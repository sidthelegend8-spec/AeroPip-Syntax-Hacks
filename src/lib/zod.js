import { z } from "zod";

// By default zod tries to write faster checks as text and run them as code. Our pages don't allow that (see
// next.config.mjs), so tell it not to try. Import z from here, never from "zod".
z.config({ jitless: true });

export { z };
