import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { loggedOut } from "../features/auth/authSlice";
import type { RootState } from "./store";
import type {
  Credentials,
  Listing,
  ListingFilters,
  ListingSummary,
  NewListing,
  NewOffer,
  Offer,
  Session,
} from "./types";

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  // Si hay sesión, cada petición lleva el token en la cabecera Authorization
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

// Igual que baseQuery, pero si la API responde 401 con sesión abierta
// (el token ha caducado), cerramos la sesión para que el usuario vuelva a entrar
const baseQueryWithLogout: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  apiTools,
  extraOptions,
) => {
  const result = await baseQuery(args, apiTools, extraOptions);
  const hadSession = (apiTools.getState() as RootState).auth.token !== null;
  if (result.error?.status === 401 && hadSession) {
    apiTools.dispatch(loggedOut());
  }
  return result;
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithLogout,
  tagTypes: ["Listing", "Offer"],
  endpoints: (builder) => ({
    // POST /auth/login. Devuelve el token y quién eres
    login: builder.mutation<Session, Credentials>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
    // GET /listings?category=Cars&city=Valencia&maxPrice=500
    getListings: builder.query<ListingSummary[], ListingFilters>({
      query: ({ category, city, maxPrice }) => ({
        url: "/listings",
        // params: RTK Query monta el ?category=...&city=... (y se salta los que son undefined)
        // La API ya los devuelve ordenados del más nuevo al más viejo
        params: { category, city, maxPrice },
      }),
      providesTags: ["Listing"],
    }),
    // GET /listings/:id
    getListing: builder.query<Listing, string>({
      query: (id) => `/listings/${id}`,
      providesTags: ["Listing"],
    }),
    // GET /listings/:id/offers
    getOffers: builder.query<Offer[], string>({
      query: (listingId) => `/listings/${listingId}/offers`,
      providesTags: ["Offer"],
    }),
    // POST /offers
    createOffer: builder.mutation<Offer, NewOffer>({
      query: (body) => ({ url: "/offers", method: "POST", body }),
      invalidatesTags: ["Offer"],
    }),
    // POST /listings
    createListing: builder.mutation<Listing, NewListing>({
      query: (body) => ({ url: "/listings", method: "POST", body }),
      invalidatesTags: ["Listing"],
    }),
    // PATCH /listings/:id  (solo el precio)
    updatePrice: builder.mutation<Listing, { id: string; price: number }>({
      query: ({ id, price }) => ({ url: `/listings/${id}`, method: "PATCH", body: { price } }),
      invalidatesTags: ["Listing"],
    }),
    // DELETE /listings/:id. No usamos lo que devuelve: void
    deleteListing: builder.mutation<void, string>({
      query: (id) => ({ url: `/listings/${id}`, method: "DELETE" }),
      invalidatesTags: ["Listing"],
    }),
  }),
});

export const {
  useLoginMutation,
  useGetListingsQuery,
  useGetListingQuery,
  useGetOffersQuery,
  useCreateOfferMutation,
  useCreateListingMutation,
  useUpdatePriceMutation,
  useDeleteListingMutation,
} = api;
