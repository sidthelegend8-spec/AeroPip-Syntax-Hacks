import { RadioPracticeLabContent } from "@/components/lab/LabPages";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Radio practice: learn what to say to ground and tower",
  description:
    "Build student pilot radio calls phrase by phrase, send them and see what comes back. Six short missions cover the first call, hold short readbacks, takeoff, landing and airports with no tower.",
  path: "/lab/radio-practice",
});

export default function RadioPracticeLabPage() {
  return <RadioPracticeLabContent />;
}
