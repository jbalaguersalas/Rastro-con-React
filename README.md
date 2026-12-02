# Rastro (web)

Web de compraventa de segunda mano hecha con React, TypeScript, Redux Toolkit (RTK Query) y React Router.

## Direcciones

- Web (Netlify): https://rastro-jbalaguer.netlify.app
- API (Render): https://api-rastro-lo94.onrender.com/api/listings

La API es la de Express del repositorio `api-rastro`, con los datos en MongoDB Atlas. La primera petición puede tardar un minuto: Render duerme la API si nadie la usa.

## Iniciar sesión

Para publicar, ofertar o gestionar tus anuncios hay que entrar. Cuenta de prueba: `ana@rastro.es` con la contraseña `rastro1234`.

La API devuelve un token JWT. La web lo guarda en Redux (y en `localStorage` para no perder la sesión al recargar) y lo manda en cada petición en la cabecera `Authorization`. Si el token caduca, la web cierra la sesión sola.

## Cómo arrancarla en local

Con la API de Express (`api-rastro`) arrancada en `http://localhost:3000`:

```bash
npm install
npm run dev   # la web en http://localhost:5173
```

Copia `.env.example` a `.env` antes de arrancar. `VITE_API_URL` es la dirección de la API, con `/api` al final.

### Tests

```bash
npm test          # los tests
npm run test:cov  # los tests y cuánto código cubren
npm run format    # formatea el código con Prettier
```

15 tests con **Vitest** y **Testing Library** que pintan los componentes en un navegador simulado (jsdom), con la API simulada (`src/test/mockApi.ts`):

- `authSlice`: entrar, salir y guardar la sesión en `localStorage`.
- `LoginPage`: avisos del formulario, error de la API y volver a la página de la que venías.
- `ListingDetailPage`: qué ve cada uno. Sin sesión se invita a entrar, el comprador puede ofertar y solo el vendedor ve su panel y las ofertas.
- `NewListingPage`: sin sesión pide entrar, valida el formulario y publica sin mandar el vendedor (sale del token).
- `SellerPanel`: cambiar el precio, borrar y enseñar el error 403 de la API.

Cubren alrededor del 73 % del código.

GitHub Actions ejecuta los tests (con la cobertura), el lint y la comprobación de formato con Prettier en cada pull request.

### La versión con json-server

La primera versión funcionaba con json-server y `db.json`. Está en la etiqueta `v1-json-server`:

```bash
git checkout v1-json-server
npm install
npm run api   # json-server en http://localhost:3001
npm run dev
```

Para dejar los datos como al principio: copia `db.initial.json` encima de `db.json`.

## Capturas

### Listado con filtros

![Listado con filtros](docs/listado.png)

### Ficha como comprador

![Ficha como comprador](docs/ficha-comprador.png)

### Ficha como vendedor

![Ficha como vendedor](docs/ficha-vendedor.png)

### Publicar

![Publicar un anuncio](docs/publicar.png)
