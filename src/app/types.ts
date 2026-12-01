// Cómo llegan los datos de la API de Express (MongoDB)

export type ListingStatus = "AVAILABLE" | "RESERVED" | "SOLD";
export type OfferStatus = "PENDING" | "ACCEPTED" | "REJECTED";

// Lo que usa el listado (GET /listings)
export type ListingSummary = {
  _id: string; // en MongoDB el id se llama _id
  title: string;
  price: number;
  category: string;
  city: string;
  status: ListingStatus;
};

// La ficha completa (GET /listings/:id): lo de arriba y más
export type Listing = ListingSummary & {
  description: string;
  publishedAt: string;
  views: number;
  seller: { id: string; name: string };
  attributes: Record<string, string | number>;
};

// Lo que espera POST /listings. El estado, la fecha y las visitas los pone la API,
// y el vendedor es quien ha iniciado sesión (sale del token)
export type NewListing = {
  title: string;
  description: string;
  price: number;
  category: string;
  city: string;
  attributes: Record<string, string | number>;
};

export type Offer = {
  _id: string;
  listing: { id: string; title: string; price: number };
  amount: number;
  status: OfferStatus;
  createdAt: string;
  buyer: { id: string; name: string };
};

// Lo que espera POST /offers. El estado y la fecha los pone la API,
// y el comprador es quien ha iniciado sesión (sale del token)
export type NewOffer = {
  listingId: string;
  amount: number;
};

// Login: lo que mandamos a POST /auth/login y lo que contesta
export type Credentials = {
  email: string;
  password: string;
};

export type AuthUser = {
  id: string;
  name: string;
};

export type Session = {
  token: string;
  user: AuthUser;
};

// Los filtros del listado. Todos opcionales
export type ListingFilters = {
  category?: string;
  city?: string;
  maxPrice?: string;
};
