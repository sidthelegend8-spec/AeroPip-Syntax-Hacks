import { LESSONS } from "@/content/course";
import { GUIDE } from "@/content/radio/guide";
import { buildLibrary } from "@/lib/flare/passages";

/** Everything Flare can look things up in, made once when the site is built. */
export const dynamic = "force-static";
export const GET = () => Response.json(buildLibrary(LESSONS, GUIDE));
