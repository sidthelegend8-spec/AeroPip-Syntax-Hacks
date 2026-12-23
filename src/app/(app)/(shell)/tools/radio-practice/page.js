import { RadioPracticeLabContent } from "@/components/lab/LabPages";

export const metadata = { title: "Radio practice" };

// Inside the app shell, which waits for browser progress to load; see the (app) layout.
export const instant = false;

export default function RadioPracticeToolPage() {
  return <RadioPracticeLabContent inApp />;
}
