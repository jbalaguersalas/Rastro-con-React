import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { z } from "zod";
import { useCreateListingMutation } from "../../app/api";
import { getErrorMessage } from "../../app/apiError";
import { CATEGORY_LABELS, CITIES } from "../../app/labels";
import { LoginLink } from "../auth/LoginLink";
import { useSession } from "../auth/useSession";

// Los mismos límites que pone la API
const schema = z.object({
  title: z.string().trim().min(1, "Escribe un título").max(100, "Como mucho 100 caracteres"),
  description: z
    .string()
    .trim()
    .min(1, "Escribe una descripción")
    .max(2000, "Como mucho 2000 caracteres"),
  price: z.number("Escribe un precio").min(0, "El precio no puede ser negativo"),
  category: z.string().min(1, "Elige una categoría"),
  city: z.string().trim().min(1, "Elige una ciudad"),
});

type FormData = z.infer<typeof schema>;

export function NewListingPage() {
  const { user } = useSession();
  const [apiError, setApiError] = useState<string | null>(null);
  const [createListing, { isLoading }] = useCreateListingMutation();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setApiError(null);
    try {
      // La API pone el estado, la fecha y las visitas. El vendedor sale del token
      const created = await createListing({ ...data, attributes: {} }).unwrap();
      navigate(`/listings/${created._id}`); // MongoDB le ha puesto el _id
    } catch (e) {
      setApiError(getErrorMessage(e));
    }
  }

  if (!user) {
    return (
      <>
        <h1>Publicar un anuncio</h1>
        <p>
          <LoginLink>Inicia sesión</LoginLink> para publicar un anuncio.
        </p>
      </>
    );
  }

  return (
    <>
      <h1>Publicar un anuncio</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        {apiError && (
          <p className="error" role="alert">
            {apiError}
          </p>
        )}

        <label htmlFor="title">Título</label>
        <input id="title" {...register("title")} />
        {errors.title && <p className="field-error">{errors.title.message}</p>}

        <label htmlFor="description">Descripción</label>
        <textarea id="description" rows={3} {...register("description")} />
        {errors.description && <p className="field-error">{errors.description.message}</p>}

        <label htmlFor="price">Precio (€)</label>
        <input id="price" type="number" {...register("price", { valueAsNumber: true })} />
        {errors.price && <p className="field-error">{errors.price.message}</p>}

        <label htmlFor="category">Categoría</label>
        <select id="category" {...register("category")}>
          <option value="">Elige una</option>
          {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {errors.category && <p className="field-error">{errors.category.message}</p>}

        <label htmlFor="city">Ciudad</label>
        <select id="city" {...register("city")}>
          <option value="">Elige una</option>
          {CITIES.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
        {errors.city && <p className="field-error">{errors.city.message}</p>}

        <p className="loading">Se publicará a nombre de {user.name}</p>
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Publicando..." : "Publicar"}
        </button>
      </form>
    </>
  );
}
