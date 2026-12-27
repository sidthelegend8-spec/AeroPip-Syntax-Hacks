"use client";

import { Button } from "@/components/ui/Button";
import { Page } from "@/components/ui/Page";

export default function ErrorPage({ reset }) {
  return (
    <Page title="Something broke on this page" intro="It is our mistake, not yours. Your logbook is safe in this browser.">
      <div className="flex flex-wrap gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button look="secondary" href="/">
          Back to the start
        </Button>
      </div>
    </Page>
  );
}
