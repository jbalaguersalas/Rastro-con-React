import { z } from "zod";

// Zod intenta usar new Function para validar más rápido. La Content-Security-Policy
// de la web (public/_headers) prohíbe ejecutar código así, y jitless le dice que ni lo intente.
// Va en su propio archivo y se importa el primero en main.tsx: así se aplica antes de que
// cualquier formulario cree sus esquemas.
z.config({ jitless: true });
