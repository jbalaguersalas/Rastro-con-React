// Añade a expect comprobaciones como toBeInTheDocument()
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { api } from "../app/api";
import { store } from "../app/store";
import { loggedOut } from "../features/auth/authSlice";

// Cada test empieza sin sesión, sin caché de RTK Query y sin nada guardado
beforeEach(() => {
  localStorage.clear();
  store.dispatch(loggedOut());
  store.dispatch(api.util.resetApiState());
});

afterEach(() => {
  cleanup(); // desmonta lo que pintó el test
  vi.unstubAllGlobals(); // devuelve el fetch de verdad
});
