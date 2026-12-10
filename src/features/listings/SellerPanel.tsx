import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import { useDeleteListingMutation, useUpdatePriceMutation } from "../../app/api";
import { getErrorMessage } from "../../app/apiError";
import type { Listing } from "../../app/types";
import styles from "./ListingDetailPage.module.css";

type SellerPanelProps = {
  listing: Listing;
};

// Lo que ve el vendedor en su propio anuncio
export function SellerPanel({ listing }: SellerPanelProps) {
  const [price, setPrice] = useState(String(listing.price)); // empieza con el precio actual
  const [error, setError] = useState<string | null>(null);
  const [updatePrice, { isLoading: isSaving }] = useUpdatePriceMutation();
  const [deleteListing] = useDeleteListingMutation();
  const navigate = useNavigate();

  async function savePrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      await updatePrice({ id: listing._id, price: Number(price) }).unwrap();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function removeListing() {
    setError(null);
    try {
      await deleteListing(listing._id).unwrap();
      navigate("/"); // el anuncio ya no existe
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  return (
    <form onSubmit={savePrice}>
      <h2>Tu anuncio</h2>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <label htmlFor="price">Nuevo precio (€)</label>
      <div className={styles.row}>
        <input id="price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
        <button type="submit" disabled={isSaving}>
          Guardar
        </button>
      </div>
      {/* type="button": si no, este botón también enviaría el formulario */}
      <button type="button" className="danger" onClick={removeListing}>
        Borrar anuncio
      </button>
    </form>
  );
}
