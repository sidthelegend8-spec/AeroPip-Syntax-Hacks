import { AirspaceExplorerLabContent } from "@/components/lab/LabPages";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Airspace explorer: classes, entry rules and VFR minimums",
  description:
    "Move an airplane through a side view of Class A, B, C, D, E and G airspace. See what a VFR pilot needs to enter each class and the 14 CFR 91.155 weather minimums, day and night.",
  path: "/lab/airspace-explorer",
});

export default function AirspaceExplorerLabPage() {
  return <AirspaceExplorerLabContent />;
}
