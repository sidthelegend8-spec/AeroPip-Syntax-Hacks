import { FourForcesLabContent } from "@/components/lab/LabPages";

export const metadata = { title: "Four forces lab" };

// Inside the app shell, which waits for browser progress to load; see the (app) layout.
export const instant = false;

export default function FourForcesToolPage() {
  return <FourForcesLabContent inApp />;
}
