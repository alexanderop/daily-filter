type Result<T> = [Error, null] | [null, T];

export async function tryCatch<T>(promise: Promise<T>): Promise<Result<T>> {
  // eslint-disable-next-line no-restricted-syntax
  try {
    const data = await promise;
    return [null, data];
  } catch (error) {
    return [error instanceof Error ? error : new Error(String(error)), null];
  }
}

export function tryCatchSync<T>(fn: () => T): Result<T> {
  // eslint-disable-next-line no-restricted-syntax
  try {
    const data = fn();
    return [null, data];
  } catch (error) {
    return [error instanceof Error ? error : new Error(String(error)), null];
  }
}

/**
Safely parse JSON and return a typed result tuple.
Avoids the need for `as` type assertions with JSON.parse.
*/
export function tryCatchJson<T>(json: string): Result<T> {
  // eslint-disable-next-line no-restricted-syntax
  try {
    const data: T = JSON.parse(json);
    return [null, data];
  } catch (error) {
    return [error instanceof Error ? error : new Error(String(error)), null];
  }
}
