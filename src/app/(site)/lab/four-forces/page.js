import { FourForcesLabContent } from "@/components/lab/LabPages";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Four forces of flight explorer",
  description:
    "An interactive diagram of lift, weight, thrust and drag. Change power and angle of attack and see how the forces affect speed and flight path in a simplified model.",
  path: "/lab/four-forces",
});

export default function FourForcesLabPage() {
  return <FourForcesLabContent />;
}
