import http from "../../src/api/httpClient";

describe("httpClient", () => {
  it("envía cookies HttpOnly con las solicitudes", () => {
    expect(http.defaults.withCredentials).toBe(true);
  });

  it("no agrega Authorization desde almacenamiento local", () => {
    expect((http.defaults.headers.common as Record<string, unknown>).Authorization).toBeUndefined();
  });
});
