import { Dashboard } from "@/components/dashboard/Dashboard";

export const metadata = { title: "Learn" };

// Renders from progress stored in the browser after a static skeleton; see the (app) layout.
export const instant = false;

export default function LearnPage() {
  return <Dashboard />;
}
