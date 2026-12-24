import { ProblemScreen } from "@/components/problems/ProblemScreen";
import { TaxiwayEndsScene } from "@/components/problems/scenes";
import { Button } from "@/components/ui/Button";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <ProblemScreen
      scene={<TaxiwayEndsScene />}
      title="This taxiway ends here"
      actions={
        <>
          <Button size="lg" href="/learn">
            Go to my lessons
          </Button>
          <Button size="lg" variant="secondary" href="/">
            Home page
          </Button>
        </>
      }
      note="That striped sign is real. US airports use it where a taxiway ends."
    >
      <p>We can&apos;t find that page. It may have moved, or the link may have a typo.</p>
    </ProblemScreen>
  );
}
