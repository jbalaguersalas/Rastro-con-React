import { vi } from "vitest";

type FakeResponse = { status: number; body: unknown };

// Cambia fetch por una API falsa. Las claves son "MÉTODO /ruta", por ejemplo:
//   mockApi({ "GET /listings/1": { status: 200, body: listing } })
// Devuelve el mock para poder comprobar qué peticiones llegaron.
export function mockApi(routes: Record<string, FakeResponse>) {
  const fakeFetch = vi.fn(async (request: Request) => {
    const path = new URL(request.url).pathname.replace("/api", "");
    const answer = routes[`${request.method} ${path}`] ?? {
      status: 404,
      body: { error: "No existe" },
    };
    // Una respuesta 204 (sin contenido) no puede llevar cuerpo
    const body = answer.status === 204 ? null : JSON.stringify(answer.body);
    return new Response(body, {
      status: answer.status,
      headers: { "Content-Type": "application/json" },
    });
  });
  vi.stubGlobal("fetch", fakeFetch);
  return fakeFetch;
}
