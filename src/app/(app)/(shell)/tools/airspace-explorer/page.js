import { AirspaceExplorerLabContent } from "@/components/lab/LabPages";

export const metadata = { title: "Airspace explorer" };

// Inside the app shell, which waits for browser progress to load; see the (app) layout.
export const instant = false;

export default function AirspaceExplorerToolPage() {
  return <AirspaceExplorerLabContent inApp />;
}
