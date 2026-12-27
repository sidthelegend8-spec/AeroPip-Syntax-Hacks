import { LoadAirplane } from "@/components/load/LoadAirplane";
import { Button } from "@/components/ui/Button";
import { Page } from "@/components/ui/Page";

export const metadata = { title: "Load the airplane", description: "Three flights that start out unsafe. Move people, bags and fuel until the airplane is safe to fly." };

export default function LoadPage() {
  return (
    <Page title="Load the airplane" intro="All three of these flights start out unsafe. Tap people to change their seats, and move the bags and the fuel, until takeoff and landing are both safe.">
      <LoadAirplane />
      <div className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-hair pt-6">
        <Button look="secondary" href="/lessons">
          Ten lessons behind the numbers
        </Button>
        <p className="text-soft">Work out the balance point yourself, and learn what heat, height and wind do.</p>
      </div>
    </Page>
  );
}
