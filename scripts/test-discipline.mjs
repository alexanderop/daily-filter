// Keep these checks independent of the test runner. The same mistakes are
// possible in a Vitest case, a Playwright step and a node:test fixture.
export default {
  meta: { type: "problem", schema: [] },
  create(context) {
    const report = (node, message) => context.report({ node, message });
    return {
      CallExpression(node) {
        const name = context.sourceCode.getText(node.callee);
        if (/(^|\.)(setTimeout|setInterval|waitForTimeout|requestAnimationFrame|sleep)$/.test(name)) {
          report(node, "Await an observable result or drive a fake clock.");
        }
        if (/^(test|it|describe)\.(only|skip|todo|skipIf|runIf|fixme|slow|setTimeout)\b/.test(name) ||
            /^(fit|xit|fdescribe|xdescribe|xtest)$/.test(name)) {
          report(node, "Run the case normally. Track a quarantine with an issue and a reason.");
        }
        if (/^(test|it|describe)$/.test(name) && node.arguments[2]?.type === "Literal") {
          report(node, "Use the project timeout.");
        }
      },
      Property(node) {
        const name = node.key.name ?? node.key.value;
        if (name === "retries" || name === "retry") {
          report(node, "Fix the cause of the failure instead of retrying the test.");
        }
        if (name === "timeout" && /^(it|test|describe)$/.test(node.parent.parent.callee?.name)) {
          report(node, "Use the project timeout.");
        }
      },
    };
  },
};
