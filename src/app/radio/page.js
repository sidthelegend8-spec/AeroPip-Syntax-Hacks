import { Page } from "@/components/ui/Page";
import { MissionList } from "@/components/radio/MissionList";
import { Button } from "@/components/ui/Button";
import { MISSIONS } from "@/content/radio";

export const metadata = { title: "Talk to the tower", description: "Six radio missions. Say each call out loud, and hear the controller answer." };

export default function RadioPage() {
  return (
    <Page title="Talk to the tower" intro="Six short missions, from your first call to the day things go wrong. Say each call out loud. The controller answers what you said, right or wrong.">
      <MissionList missions={MISSIONS.map(({ id, title, place, summary, exchanges }) => ({ id, title, place, summary, calls: exchanges.length }))} />
      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button look="secondary" href="/guide">
          Read the radio guide
        </Button>
        <p className="text-soft">Every word and rule in these missions, on one page.</p>
      </div>
    </Page>
  );
}
