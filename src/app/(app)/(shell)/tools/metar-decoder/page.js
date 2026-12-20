import { MetarDecoderLabContent } from "@/components/lab/LabPages";

export const metadata = { title: "METAR decoder" };

// Inside the app shell, which waits for browser progress to load; see the (app) layout.
export const instant = false;

export default function MetarDecoderToolPage() {
  return <MetarDecoderLabContent inApp />;
}
