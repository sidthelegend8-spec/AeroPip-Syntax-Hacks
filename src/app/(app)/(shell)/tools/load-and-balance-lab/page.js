import { LoadAndBalanceLabContent } from "@/components/lab/LabPages";

export const metadata = { title: "Load and balance lab" };

// Inside the app shell, which waits for browser progress to load; see the (app) layout.
export const instant = false;

export default function LoadAndBalanceLabToolPage() {
  return <LoadAndBalanceLabContent inApp />;
}
