import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { store } from "../../app/store";
import type { Listing } from "../../app/types";
import { mockApi } from "../../test/mockApi";
import { loggedIn } from "../auth/authSlice";
import { ListingDetailPage } from "./ListingDetailPage";

const ana = { id: "660000000000000000000001", name: "Ana García" };
const luis = { id: "660000000000000000000002", name: "Luis Martín" };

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
  seller: ana,
  attributes: {},
};

const offer = {
  _id: "o1",
  listing: { id: "1", title: listing.title, price: 120 },
  amount: 100,
  status: "PENDING",
  createdAt: "2026-12-01T00:00:00.000Z",
  buyer: luis,
};

function renderListing() {
  mockApi({
    "GET /listings/1": { status: 200, body: listing },
    "GET /listings/1/offers": { status: 200, body: [offer] },
  });
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/listings/1"]}>
        <Routes>
          <Route path="/listings/:id" element={<ListingDetailPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
}

describe("ListingDetailPage: qué ve cada uno", () => {
  it("sin sesión invita a iniciar sesión y no enseña las ofertas", async () => {
    renderListing();

    expect(await screen.findByText("Bicicleta de paseo")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Inicia sesión" })).toBeInTheDocument();
    expect(screen.queryByText(/Ofertas/)).not.toBeInTheDocument();
  });

  it("un comprador puede ofertar, pero no ve las ofertas de otros", async () => {
    store.dispatch(loggedIn({ token: "t", user: luis }));
    renderListing();

    expect(await screen.findByRole("heading", { name: "Hacer una oferta" })).toBeInTheDocument();
    expect(screen.queryByText("Tu anuncio")).not.toBeInTheDocument();
    expect(screen.queryByText(/Ofertas/)).not.toBeInTheDocument();
  });

  it("el vendedor ve su panel y las ofertas recibidas", async () => {
    store.dispatch(loggedIn({ token: "t", user: ana }));
    renderListing();

    expect(await screen.findByRole("heading", { name: "Tu anuncio" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Ofertas (1)" })).toBeInTheDocument();
    expect(screen.getByText("Luis Martín")).toBeInTheDocument();
  });
});
