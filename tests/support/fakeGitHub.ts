import { createHash } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { z } from "zod";
import { tryCatchJson } from "../../src/utils/tryCatch";

/**
An in-memory stand-in for the slice of GitHub the admin uses: the OAuth
endpoints, `/user`, the GraphQL tree query and the contents API. It speaks
real HTTP, so the client's request building and response parsing run for real.
*/
export interface FakeGitHub {
  url: string;
  files: Map<string, Buffer>;
  commits: { path: string; message: string }[];
  /** Runs before a contents PUT is applied, e.g. to simulate a concurrent commit. */
  beforePut?: (path: string) => void;
  /** Called after every commit. */
  onCommit?: (commit: { path: string; message: string }) => void;
  /** Status to answer the next contents PUT with instead of applying it. */
  failNextPut?: number;
  close: () => Promise<void>;
}

export const FAKE_TOKEN = "fake-user-token";
export const FAKE_CODE = "fake-code";
export const FAKE_REFRESH = "fake-refresh";

/**
The sha GitHub reports for a file: git's blob hash.
*/
export const blobSha = (bytes: Buffer): string =>
  createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");

const tokenRequest = z.object({
  code: z.string().optional(),
  refresh_token: z.string().optional(),
});
const graphqlRequest = z.object({
  variables: z.object({ expression: z.string() }),
});
const putRequest = z.object({
  message: z.string(),
  content: z.string(),
  sha: z.string().optional(),
});

interface Exchange {
  request: IncomingMessage;
  response: ServerResponse;
  url: URL;
  body: unknown;
}

function send(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  const [, body] = tryCatchJson<unknown>(Buffer.concat(chunks).toString("utf8"));
  return body;
}

function authorize({ response, url }: Exchange) {
  const target = new URL(url.searchParams.get("redirect_uri") ?? "https://invalid/");
  target.searchParams.set("code", FAKE_CODE);
  target.searchParams.set("state", url.searchParams.get("state") ?? "");
  response.writeHead(302, { Location: target.href });
  response.end();
}

function token({ response, body }: Exchange) {
  const grant = tokenRequest.safeParse(body);
  const valid = grant.success && (grant.data.code === FAKE_CODE || grant.data.refresh_token === FAKE_REFRESH);
  if (!valid) return send(response, 200, { error: "bad_verification_code" });
  send(response, 200, {
    access_token: FAKE_TOKEN,
    expires_in: 28_800,
    refresh_token: FAKE_REFRESH,
  });
}

export async function startFakeGitHub(options: { login: string; port?: number }): Promise<FakeGitHub> {
  const files = new Map<string, Buffer>();
  const commits: FakeGitHub["commits"] = [];
  const fake: FakeGitHub = { url: "", files, commits, close: async () => {} };

  function graphql({ response, body }: Exchange) {
    const head = String(commits.length).padStart(40, "0");
    const plan = z.object({ variables: z.record(z.string(), z.string()) }).safeParse(body);
    if (plan.success && plan.data.variables.branch) {
      const repository: Record<string, unknown> = { ref: { target: { oid: head } } };
      for (const [key, value] of Object.entries(plan.data.variables)) {
        if (!key.startsWith("path")) continue;
        const bytes = files.get(value.split(":", 2)[1]);
        repository[key.replace("path", "file")] = bytes ? { oid: blobSha(bytes) } : null;
      }
      return send(response, 200, { data: { repository } });
    }
    return commitMutation(response, body, head);
  }

  function commitMutation(response: Exchange["response"], body: unknown, head: string) {
    const change = z
      .object({
        variables: z.object({
          input: z.object({
            expectedHeadOid: z.string(),
            message: z.object({ headline: z.string() }),
            fileChanges: z.object({
              additions: z.array(z.object({ path: z.string(), contents: z.string() })),
            }),
          }),
        }),
      })
      .safeParse(body);
    if (change.success) {
      const { expectedHeadOid, message, fileChanges } = change.data.variables.input;
      if (expectedHeadOid !== head)
        return send(response, 200, { errors: [{ type: "STALE_DATA", message: "Head changed" }] });
      for (const a of fileChanges.additions) files.set(a.path, Buffer.from(a.contents, "base64"));
      commits.push({ path: fileChanges.additions[0].path, message: message.headline });
      return send(response, 200, {
        data: {
          createCommitOnBranch: {
            commit: {
              oid: String(commits.length).padStart(40, "0"),
              url: "https://github.test/commit/" + commits.length,
            },
          },
        },
      });
    }
    const query = graphqlRequest.safeParse(body);
    if (!query.success) return send(response, 400, { message: "Bad query" });
    const directory = `${query.data.variables.expression.split(":", 2)[1] ?? ""}/`;
    const entries = [...files]
      .filter(([path]) => path.startsWith(directory) && !path.slice(directory.length).includes("/"))
      .map(([path, bytes]) => ({
        name: path.slice(directory.length),
        object: { oid: blobSha(bytes), text: bytes.toString("utf8") },
      }));
    send(response, 200, { data: { repository: { object: { entries } } } });
  }

  function getContent(path: string, { response }: Exchange) {
    const bytes = files.get(path);
    if (!bytes) return send(response, 404, { message: "Not Found" });
    send(response, 200, {
      sha: blobSha(bytes),
      encoding: "base64",
      content: bytes.toString("base64"),
    });
  }

  function putContent(path: string, { response, body }: Exchange) {
    fake.beforePut?.(path);
    if (fake.failNextPut) {
      const status = fake.failNextPut;
      fake.failNextPut = undefined;
      return send(response, status, { message: "Simulated failure" });
    }
    const put = putRequest.safeParse(body);
    if (!put.success) return send(response, 400, { message: "Bad request" });
    const existing = files.get(path);
    if (existing && !put.data.sha) {
      return send(response, 422, { message: 'Invalid request.\n\n"sha" wasn\'t supplied.' });
    }
    const expected = existing ? blobSha(existing) : undefined;
    if (put.data.sha !== expected) {
      return send(response, 409, { message: `${path} does not match ${put.data.sha}` });
    }
    const bytes = Buffer.from(put.data.content, "base64");
    files.set(path, bytes);
    commits.push({ path, message: put.data.message });
    fake.onCommit?.(commits.at(-1)!);
    send(response, existing ? 200 : 201, {
      content: { sha: blobSha(bytes) },
      commit: {
        sha: String(commits.length).padStart(40, "0"),
        html_url: `https://github.test/commit/${commits.length}`,
      },
    });
  }

  function contents(exchange: Exchange) {
    const path = decodeURIComponent(exchange.url.pathname.split("/contents/", 2)[1] ?? "");
    return exchange.request.method === "PUT" ? putContent(path, exchange) : getContent(path, exchange);
  }

  function api(exchange: Exchange) {
    const { request, response, url } = exchange;
    if (request.headers.authorization !== `Bearer ${FAKE_TOKEN}`) {
      return send(response, 401, { message: "Bad credentials" });
    }
    if (url.pathname === "/user") return send(response, 200, { login: options.login });
    if (url.pathname.includes("/git/trees/"))
      return send(response, 200, {
        tree: [...files.keys()].map(path => ({ path, type: "blob" })),
        truncated: false,
      });
    if (url.pathname.endsWith("/status"))
      return send(response, 200, { statuses: [{ context: "netlify/blog", state: "success" }] });
    if (url.pathname === "/graphql") return graphql(exchange);
    if (url.pathname.includes("/contents/")) return contents(exchange);
    send(response, 404, { message: "Not Found" });
  }

  const publicRoutes: Record<string, (exchange: Exchange) => void> = {
    "/login/oauth/authorize": authorize,
    "/login/oauth/access_token": token,
  };

  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "https://fake.github");
    const exchange = { request, response, url, body: await readJson(request) };
    const handler = publicRoutes[url.pathname] ?? api;
    handler(exchange);
  });

  await new Promise<void>(resolve => server.listen(options.port ?? 0, "127.0.0.1", resolve));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  fake.url = `http://127.0.0.1:${port}`;
  fake.close = () => new Promise(resolve => server.close(() => resolve()));
  return fake;
}
