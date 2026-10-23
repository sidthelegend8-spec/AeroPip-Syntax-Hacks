import { ProgressOverview } from "@/components/progress/ProgressOverview";

export const metadata = { title: "Progress" };

// Renders from progress stored in the browser after a static skeleton; see the (app) layout.
export const instant = false;

export default function ProgressPage() {
  return <ProgressOverview />;
}
