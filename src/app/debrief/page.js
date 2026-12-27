import { Debrief } from "@/components/debrief/Debrief";
import { Flare } from "@/components/flare/Flare";
import { Page } from "@/components/ui/Page";
import { CATALOG } from "@/content/catalog";

export const metadata = { title: "Debrief", description: "What went wrong, what went well, and what to practice next." };

export default function DebriefPage() {
  return (
    <Page title="How did it go?" intro="After a flight, pilots sit down and talk it through. This is that talk.">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
        <Debrief catalog={CATALOG} />
        <Flare catalog={CATALOG} />
      </div>
    </Page>
  );
}
