// La API habla en inglés; estos son los textos en español que ve el usuario

export const CATEGORY_LABELS: Record<string, string> = {
  Cars: "Coches",
  Phones: "Móviles",
  Clothes: "Ropa",
  Furniture: "Muebles",
};

export const STATUS_LABELS: Record<string, string> = {
  AVAILABLE: "Disponible",
  RESERVED: "Reservado",
  SOLD: "Vendido",
  PENDING: "Pendiente",
  ACCEPTED: "Aceptada",
  REJECTED: "Rechazada",
};

export const CITIES = ["Valencia", "Alicante", "Castellón"];

// 6500 → "6.500 €"
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    useGrouping: "always", // si no, en español solo pone el punto desde 10.000
  }).format(price);
}
