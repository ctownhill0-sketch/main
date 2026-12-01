/** Small real HTTP client for local setup/tests; no API mocks or embedded credentials. */
export function localClient(origin) {
  let cookie = "";
  return {
    async call(
      path,
      { method = "GET", body, expected = 200, headers = {} } = {},
    ) {
      const response = await fetch(origin + path, {
        method,
        headers: {
          ...(cookie ? { Cookie: cookie } : {}),
          ...(method !== "GET"
            ? { Origin: origin, "Content-Type": "application/json" }
            : {}),
          ...headers,
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
      const values = response.headers.getSetCookie();
      if (values.length) cookie = values.map((s) => s.split(";")[0]).join("; ");
      const value = await response.json();
      if (expected !== null && response.status !== expected)
        throw Error(
          "Unexpected HTTP status " +
            response.status +
            " for " +
            path +
            ": " +
            JSON.stringify(value),
        );
      return { status: response.status, value, headers: response.headers };
    },
    async signIn(email, password) {
      return this.call("/api/auth/sign-in/email", {
        method: "POST",
        body: { email, password },
      });
    },
    get cookie() {
      return cookie;
    },
  };
}
