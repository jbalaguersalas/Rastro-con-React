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
  // Con sesión abierta, cada petición lleva el token para que la API sepa quién es
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

// Si la API responde 401 con sesión abierta, el token ha caducado: cerramos la sesión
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
    // Devuelve el token y quién eres
    login: builder.mutation<Session, Credentials>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),
    getListings: builder.query<ListingSummary[], ListingFilters>({
      query: ({ category, city, maxPrice }) => ({
        url: "/listings",
        // RTK Query monta ?category=...&city=... y se salta los filtros vacíos
        params: { category, city, maxPrice },
      }),
      providesTags: ["Listing"],
    }),
    getListing: builder.query<Listing, string>({
      query: (id) => `/listings/${id}`,
      providesTags: ["Listing"],
    }),
    getOffers: builder.query<Offer[], string>({
      query: (listingId) => `/listings/${listingId}/offers`,
      providesTags: ["Offer"],
    }),
    createOffer: builder.mutation<Offer, NewOffer>({
      query: (body) => ({ url: "/offers", method: "POST", body }),
      invalidatesTags: ["Offer"],
    }),
    createListing: builder.mutation<Listing, NewListing>({
      query: (body) => ({ url: "/listings", method: "POST", body }),
      invalidatesTags: ["Listing"],
    }),
    // Solo se puede cambiar el precio
    updatePrice: builder.mutation<Listing, { id: string; price: number }>({
      query: ({ id, price }) => ({ url: `/listings/${id}`, method: "PATCH", body: { price } }),
      invalidatesTags: ["Listing"],
    }),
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
