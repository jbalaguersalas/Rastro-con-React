import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router";
import { z } from "zod";
import { useLoginMutation } from "../../app/api";
import { getErrorMessage } from "../../app/apiError";
import { useSession } from "./useSession";

const schema = z.object({
  email: z.email("Escribe un email válido"),
  password: z.string().min(1, "Escribe tu contraseña"),
});

type FormData = z.infer<typeof schema>;

export function LoginPage() {
  const [apiError, setApiError] = useState<string | null>(null);
  const [login, { isLoading }] = useLoginMutation();
  const { logIn } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  // Si venía de otra página (por ejemplo, de un anuncio), volvemos allí al entrar
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setApiError(null);
    try {
      const session = await login(data).unwrap();
      logIn(session);
      navigate(from, { replace: true });
    } catch (requestError) {
      setApiError(getErrorMessage(requestError));
    }
  }

  return (
    <>
      <h1>Iniciar sesión</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        {apiError && (
          <p className="error" role="alert">
            {apiError}
          </p>
        )}

        <label htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="email" {...register("email")} />
        {errors.email && <p className="field-error">{errors.email.message}</p>}

        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          {...register("password")}
        />
        {errors.password && <p className="field-error">{errors.password.message}</p>}

        <p className="loading">Para probar: ana@rastro.es y la contraseña rastro1234</p>
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </>
  );
}
