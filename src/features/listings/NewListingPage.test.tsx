import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { store } from "../../app/store";
import { mockApi } from "../../test/mockApi";
import { loggedIn } from "../auth/authSlice";
import { NewListingPage } from "./NewListingPage";

const ana = { id: "660000000000000000000001", name: "Ana García" };

function renderNewListing() {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/listings/new"]}>
        <Routes>
          <Route path="/listings/new" element={<NewListingPage />} />
          <Route path="/listings/nuevo-id" element={<p>Ficha del anuncio nuevo</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
}

// Rellena el formulario con datos válidos (el título se puede cambiar)
async function fillForm(title = "Mesa de roble") {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Título"), title);
  await user.type(screen.getByLabelText("Descripción"), "Para 6 personas");
  await user.type(screen.getByLabelText("Precio (€)"), "200");
  await user.selectOptions(screen.getByLabelText("Categoría"), "Cars");
  await user.selectOptions(screen.getByLabelText("Ciudad"), "Valencia");
  await user.click(screen.getByRole("button", { name: "Publicar" }));
}

describe("NewListingPage", () => {
  it("sin sesión pide iniciar sesión en lugar de enseñar el formulario", () => {
    renderNewListing();

    expect(screen.getByRole("link", { name: "Inicia sesión" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Título")).not.toBeInTheDocument();
  });

  it("avisa si el título pasa de 100 caracteres, sin llamar a la API", async () => {
    store.dispatch(loggedIn({ token: "t", user: ana }));
    const fakeFetch = mockApi({});
    renderNewListing();

    await fillForm("a".repeat(101));

    expect(await screen.findByText("Como mucho 100 caracteres")).toBeInTheDocument();
    expect(fakeFetch).not.toHaveBeenCalled();
  });

  it("publica sin mandar el vendedor (sale del token) y abre la ficha nueva", async () => {
    store.dispatch(loggedIn({ token: "token-de-ana", user: ana }));
    const fakeFetch = mockApi({ "POST /listings": { status: 201, body: { _id: "nuevo-id" } } });
    renderNewListing();

    await fillForm();

    expect(await screen.findByText("Ficha del anuncio nuevo")).toBeInTheDocument();
    const request = fakeFetch.mock.calls[0][0];
    expect(request.headers.get("Authorization")).toBe("Bearer token-de-ana");
    const body = await request.json();
    expect(body).toEqual({
      title: "Mesa de roble",
      description: "Para 6 personas",
      price: 200,
      category: "Cars",
      city: "Valencia",
      attributes: {},
    });
  });
});
