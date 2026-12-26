import { Preflight } from "@/components/preflight/Preflight";
import { getQuestionPool } from "@/content";

export const metadata = { title: "Daily Preflight" };

// Renders from progress stored in the browser after a static skeleton; see the (app) layout.
export const instant = false;

export default function PreflightPage() {
  return <Preflight pool={getQuestionPool()} />;
}
