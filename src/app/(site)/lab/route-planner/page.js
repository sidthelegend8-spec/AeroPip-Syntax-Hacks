import { RoutePlannerLabContent } from "@/components/lab/LabPages";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Route planner: course, heading, wind and fuel",
  description:
    "Plan a practice flight in a fictional training area. See distance, true and magnetic course, wind correction angle, groundspeed, time en route and fuel with a VFR reserve.",
  path: "/lab/route-planner",
});

export default function RoutePlannerLabPage() {
  return <RoutePlannerLabContent />;
}
