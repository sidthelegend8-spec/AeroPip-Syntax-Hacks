import { Button } from "@/components/ui/Button";
import { Page } from "@/components/ui/Page";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Page title="Say again?" intro="There is no page at this address. The link may be old, or a letter is missing.">
      <div className="flex flex-wrap gap-3">
        <Button href="/">Back to the start</Button>
        <Button look="secondary" href="/radio">
          Radio missions
        </Button>
      </div>
    </Page>
  );
}
