import { ToolsIndex } from "@/components/lab/ToolsIndex";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Interactive labs",
  description:
    "Five free aviation labs: the four forces, a route planner, an airspace explorer, a METAR decoder and a load and balance lab. Simplified models for learning, not flight tools.",
  path: "/lab",
});

export default function LabIndexPage() {
  return (
    <div className="py-6 lg:py-8">
      <ToolsIndex base="/lab" eyebrow="Labs" />
    </div>
  );
}
