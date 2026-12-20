import { LoadAndBalanceLabContent } from "@/components/lab/LabPages";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Load and balance lab: weight, CG and density altitude",
  description:
    "Load people, baggage and fuel into an example four-seat airplane. See the weight, arm and moment of each item, where the CG falls on the envelope, how it moves as fuel burns, and how heat and height raise the density altitude.",
  path: "/lab/load-and-balance-lab",
});

export default function LoadAndBalanceLabPage() {
  return <LoadAndBalanceLabContent />;
}
