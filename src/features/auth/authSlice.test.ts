import { describe, expect, it } from "vitest";
import { authReducer, loggedIn, loggedOut, saveSession } from "./authSlice";

const session = { token: "token-de-prueba", user: { id: "1", name: "Ana García" } };

describe("authSlice", () => {
  it("loggedIn guarda el token y el usuario", () => {
    const state = authReducer({ token: null, user: null }, loggedIn(session));

    expect(state).toEqual(session);
  });

  it("loggedOut borra la sesión", () => {
    const state = authReducer(session, loggedOut());

    expect(state).toEqual({ token: null, user: null });
  });

  it("saveSession guarda la sesión en localStorage y la borra al salir", () => {
    saveSession(session);
    expect(JSON.parse(localStorage.getItem("session") ?? "null")).toEqual(session);

    saveSession({ token: null, user: null });
    expect(localStorage.getItem("session")).toBeNull();
  });
});
