import { Link, useParams } from "react-router";
import { useGetListingQuery } from "../../app/api";
import { CATEGORY_LABELS, formatPrice } from "../../app/labels";
import type { Listing } from "../../app/types";
import { Loading } from "../../components/ui/Loading";
import { OfferForm } from "../offers/OfferForm";
import { OfferList } from "../offers/OfferList";
import { LoginLink } from "../auth/LoginLink";
import { useSession } from "../auth/useSession";
import styles from "./ListingDetailPage.module.css";
import { SellerPanel } from "./SellerPanel";
import { StatusBadge } from "./StatusBadge";

export function ListingDetailPage() {
  const { id = "" } = useParams();
  const { user } = useSession();
  const { data: listing, isLoading, isError } = useGetListingQuery(id);

  if (isLoading) return <Loading />;
  if (isError || !listing) {
    return (
      <>
        <p className="error" role="alert">
          Ese anuncio no existe.
        </p>
        <Link to="/">← Volver a los anuncios</Link>
      </>
    );
  }

  const isSeller = listing.seller.id === user?.id;

  return (
    <>
      <Link to="/">← Volver a los anuncios</Link>
      <div className={styles.layout}>
        <article className={styles.main}>
          <h1>{listing.title}</h1>
          <StatusBadge status={listing.status} />
          <span className={styles.price}>{formatPrice(listing.price)}</span>
          <p>{listing.description}</p>
          <dl className={styles.facts}>
            <div>
              <dt>Categoría</dt>
              <dd>{CATEGORY_LABELS[listing.category]}</dd>
            </div>
            <div>
              <dt>Ciudad</dt>
              <dd>{listing.city}</dd>
            </div>
            <div>
              <dt>Vendedor</dt>
              <dd>{listing.seller.name}</dd>
            </div>
            <div>
              <dt>Visitas</dt>
              <dd>{listing.views}</dd>
            </div>
          </dl>
        </article>
        <aside className={styles.side}>
          <ListingActions listing={listing} isSeller={isSeller} isLoggedIn={user !== null} />
          {/* Las ofertas solo las ve el vendedor: la API no se las da a nadie más */}
          {isSeller && <OfferList listingId={listing._id} />}
        </aside>
      </div>
    </>
  );
}

type ListingActionsProps = {
  listing: Listing;
  isSeller: boolean;
  isLoggedIn: boolean;
};

// La columna de la derecha: qué puede hacer cada uno con el anuncio
function ListingActions({ listing, isSeller, isLoggedIn }: ListingActionsProps) {
  if (isSeller) return <SellerPanel listing={listing} />;
  if (listing.status !== "AVAILABLE") {
    return <p className="loading">Este anuncio ya no admite ofertas.</p>;
  }
  if (!isLoggedIn) {
    return (
      <p>
        <LoginLink>Inicia sesión</LoginLink> para hacer una oferta.
      </p>
    );
  }
  return <OfferForm listingId={listing._id} />;
}
