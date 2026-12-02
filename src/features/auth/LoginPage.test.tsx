import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { store } from "../../app/store";
import { mockApi } from "../../test/mockApi";
import { LoginPage } from "./LoginPage";

// Pinta el login como si vinieras de la ficha del anuncio 1
function renderLogin() {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[{ pathname: "/login", state: { from: "/listings/1" } }]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/listings/1" element={<p>Ficha del anuncio</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
}

async function fillAndSubmit(email: string, password: string) {
  const user = userEvent.setup();
  if (email) await user.type(screen.getByLabelText("Email"), email);
  if (password) await user.type(screen.getByLabelText("Contraseña"), password);
  await user.click(screen.getByRole("button", { name: "Entrar" }));
}

describe("LoginPage", () => {
  it("avisa si faltan el email o la contraseña, sin llamar a la API", async () => {
    const fakeFetch = mockApi({});
    renderLogin();

    await fillAndSubmit("", "");

    expect(await screen.findByText("Escribe un email válido")).toBeInTheDocument();
    expect(screen.getByText("Escribe tu contraseña")).toBeInTheDocument();
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it("enseña el error de la API si la contraseña está mal", async () => {
    mockApi({
      "POST /auth/login": { status: 401, body: { error: "Email o contraseña incorrectos" } },
    });
    renderLogin();

    await fillAndSubmit("ana@rastro.es", "mala");

    expect(await screen.findByRole("alert")).toHaveTextContent("Email o contraseña incorrectos");
    expect(store.getState().auth.user).toBeNull();
  });

  it("al entrar guarda la sesión y vuelve a la página de la que venías", async () => {
    const session = { token: "token-de-prueba", user: { id: "1", name: "Ana García" } };
    mockApi({ "POST /auth/login": { status: 200, body: session } });
    renderLogin();

    await fillAndSubmit("ana@rastro.es", "rastro1234");

    expect(await screen.findByText("Ficha del anuncio")).toBeInTheDocument();
    expect(store.getState().auth).toEqual(session);
  });
});
