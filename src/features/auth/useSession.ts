import { api } from "../../app/api";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import type { Session } from "../../app/types";
import { loggedIn, loggedOut } from "./authSlice";

// Quién ha iniciado sesión (null si nadie) y las funciones para entrar y salir
export function useSession() {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();

  function logIn(session: Session) {
    dispatch(loggedIn(session));
  }

  function logOut() {
    dispatch(loggedOut());
    // Borra la caché de RTK Query: las ofertas que veía este usuario no deben quedarse
    dispatch(api.util.resetApiState());
  }

  return { user, logIn, logOut };
}
