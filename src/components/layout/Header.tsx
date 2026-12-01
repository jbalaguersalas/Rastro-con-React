import { Link, NavLink } from "react-router";
import { useSession } from "../../features/auth/useSession";
import styles from "./Header.module.css";

export function Header() {
  const { user, logOut } = useSession();

  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
        <Link to="/" className={styles.logo}>
          rastro
        </Link>
        <NavLink to="/" end>
          Anuncios
        </NavLink>
        <NavLink to="/listings/new">Publicar</NavLink>
        <span className={styles.spacer} />
        {user ? (
          <div className={styles.user}>
            <span>Hola, {user.name}</span>
            <button type="button" className={styles.logout} onClick={logOut}>
              Salir
            </button>
          </div>
        ) : (
          <NavLink to="/login">Entrar</NavLink>
        )}
      </nav>
    </header>
  );
}
