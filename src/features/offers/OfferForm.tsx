import { useState } from "react";
import type { FormEvent } from "react";
import { useCreateOfferMutation } from "../../app/api";
import { getErrorMessage } from "../../app/apiError";

type OfferFormProps = {
  listingId: string;
};

export function OfferForm({ listingId }: OfferFormProps) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [createOffer, { isLoading }] = useCreateOfferMutation();

  async function sendOffer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const offerAmount = Number(amount); // el campo da texto: "250" → 250
    if (offerAmount <= 0) {
      setError("La oferta tiene que ser mayor que cero.");
      return;
    }
    setError(null);
    try {
      // La API pone el estado y la fecha. El comprador sale del token
      await createOffer({ listingId, amount: offerAmount }).unwrap();
      setAmount("");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  return (
    <form onSubmit={sendOffer}>
      <h2>Hacer una oferta</h2>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <label htmlFor="amount">Tu oferta (€)</label>
      <input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Enviando..." : "Ofertar"}
      </button>
    </form>
  );
}
