import { SUBJECTS } from "@/content";
import { UPDATED } from "@/content/updated";
import { buildLibrary } from "@/lib/flare/passages";

// The lesson sections Flare looks answers up in. The same for everybody, so Next.js builds it once, with the site.
// The search itself runs in the browser: no question ever comes here.
export const GET = () => Response.json(buildLibrary(SUBJECTS, UPDATED));
