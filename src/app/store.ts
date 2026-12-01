import { configureStore } from "@reduxjs/toolkit";
import { authReducer, saveSession } from "../features/auth/authSlice";
import { api } from "./api";

// El store guarda la sesión (token y usuario) y la caché de RTK Query
export const store = configureStore({
  reducer: {
    auth: authReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefault) => getDefault().concat(api.middleware),
});

// Cada vez que cambia el store, guardamos la sesión en localStorage
store.subscribe(() => saveSession(store.getState().auth));

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
