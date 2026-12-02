import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { store } from "../../app/store";
import type { Listing } from "../../app/types";
import { mockApi } from "../../test/mockApi";
import { SellerPanel } from "./SellerPanel";

const listing: Listing = {
  _id: "1",
  title: "Bicicleta de paseo",
  price: 120,
  category: "Sports",
  city: "Valencia",
  status: "AVAILABLE",
  description: "Poco uso",
  publishedAt: "2026-12-01T00:00:00.000Z",
  views: 3,
  seller: { id: "660000000000000000000001", name: "Ana García" },
  attributes: {},
};

function renderPanel() {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/listings/1"]}>
        <Routes>
          <Route path="/listings/1" element={<SellerPanel listing={listing} />} />
          <Route path="/" element={<p>Listado de anuncios</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
}

describe("SellerPanel", () => {
  it("guarda el precio nuevo con PATCH /listings/:id", async () => {
    const fakeFetch = mockApi({
      "PATCH /listings/1": { status: 200, body: { ...listing, price: 90 } },
    });
    renderPanel();
    const user = userEvent.setup();

    await user.clear(screen.getByLabelText("Nuevo precio (€)"));
    await user.type(screen.getByLabelText("Nuevo precio (€)"), "90");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    const request = fakeFetch.mock.calls[0][0];
    expect(request.method).toBe("PATCH");
    expect(await request.json()).toEqual({ price: 90 });
  });

  it("al borrar el anuncio vuelve al listado", async () => {
    mockApi({ "DELETE /listings/1": { status: 204, body: null } });
    renderPanel();

    await userEvent.setup().click(screen.getByRole("button", { name: "Borrar anuncio" }));

    expect(await screen.findByText("Listado de anuncios")).toBeInTheDocument();
  });

  it("enseña el error si la API no le deja (403)", async () => {
    mockApi({
      "DELETE /listings/1": { status: 403, body: { error: "Solo el vendedor puede hacer esto" } },
    });
    renderPanel();

    await userEvent.setup().click(screen.getByRole("button", { name: "Borrar anuncio" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Solo el vendedor puede hacer esto");
  });
});
