import { Link, useLocation } from "react-router";

type LoginLinkProps = {
  children: string;
};

// Enlace al login que recuerda la página actual, para volver a ella al entrar
export function LoginLink({ children }: LoginLinkProps) {
  const location = useLocation();
  return (
    <Link to="/login" state={{ from: location.pathname }}>
      {children}
    </Link>
  );
}
