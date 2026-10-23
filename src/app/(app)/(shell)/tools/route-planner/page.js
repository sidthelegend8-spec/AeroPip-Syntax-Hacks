import { RoutePlannerLabContent } from "@/components/lab/LabPages";

export const metadata = { title: "Route planner" };

// Inside the app shell, which waits for browser progress to load; see the (app) layout.
export const instant = false;

export default function RoutePlannerToolPage() {
  return <RoutePlannerLabContent inApp />;
}
