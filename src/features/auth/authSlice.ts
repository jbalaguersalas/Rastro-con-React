import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { AuthUser, Session } from "../../app/types";

// La sesión se guarda en localStorage para seguir dentro al recargar la página
const STORAGE_KEY = "session";

type AuthState = {
  token: string | null;
  user: AuthUser | null;
};

function loadSession(): AuthState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as Session;
  } catch {
    // localStorage bloqueado o datos rotos: empezamos sin sesión
  }
  return { token: null, user: null };
}

export function saveSession(state: AuthState) {
  try {
    if (state.token) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Si no se puede guardar, la sesión dura hasta que se recargue la página
  }
}

const authSlice = createSlice({
  name: "auth",
  initialState: loadSession,
  reducers: {
    loggedIn: (_state, action: PayloadAction<Session>) => action.payload,
    loggedOut: () => ({ token: null, user: null }),
  },
});

export const { loggedIn, loggedOut } = authSlice.actions;
export const authReducer = authSlice.reducer;
