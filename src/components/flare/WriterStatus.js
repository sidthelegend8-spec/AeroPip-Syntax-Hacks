import { useEffect } from "react";
import Link from "next/link";
import { Download } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/Progress";
import { megabytes } from "@/lib/flare/model";
import { writer } from "./flare";

export const WHY_NOT = {
  phone: "Written study help needs a computer for now. We haven't tested it on phones and tablets.",
  memory: "Written study help needs a computer with at least 8 GB of memory, and this one reports less.",
  browser: "This browser can't keep the files that written study help needs. A private window can be the reason.",
  failed: "Written study help couldn't start on this computer.",
};

const PROBLEMS = {
  network: "The download stopped. Check your connection and try again. It continues where it left off.",
  checksum: "A piece of the download was damaged, so we threw it away. Try again to get a new one.",
  space: "There isn't enough free space in this browser for the download.",
  engine: "That didn't start on this computer. A slower version may.",
};

/** Offers the language model, and shows how its download is going. Nothing is downloaded before the tap. */
export function WriterOffer({ model, onDownload, onLeave }) {
  const { status, bytes, done, total, problem } = model;
  // Not when the window opens: asking the graphics chip stopped all drawing for 0.16 seconds in our test.
  useEffect(() => {
    writer.check();
  }, []);
  if (status === "downloading") {
    return (
      <Box>
        <ProgressBar value={done} max={total || 1} label="Download" />
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="tabular text-sm text-soft">{total ? `${Math.round(done / 1e6)} of ${megabytes(total)}` : "Starting the download"}</p>
          <Button variant="secondary" size="sm" onClick={writer.stop}>
            Stop
          </Button>
        </div>
      </Box>
    );
  }
  if (status === "starting") return <Box role="status">Starting on this computer. This can take a few seconds.</Box>;
  if (status !== "offered") return null;
  return (
    <Box>
      <p className="font-semibold text-ink">Want a written answer?</p>
      <p className="mt-1">
        For study tips and everyday words, Flare can write with a small open AI model that runs on this computer. It can be wrong, so it never answers questions about flying.
      </p>
      {problem && (
        <p role="alert" className="mt-2 text-bad">
          {PROBLEMS[problem] ?? PROBLEMS.network}
        </p>
      )}
      <Button size="sm" onClick={onDownload} className="mt-3">
        <Download className="h-4 w-4" /> Download {megabytes(bytes)}
      </Button>
      <p className="mt-2 text-xs text-muted">
        One time, from Hugging Face, which sees your internet address as with any download.{" "}
        <Link href="/privacy#flare" onNavigate={onLeave} className="underline underline-offset-2">
          Privacy Policy
        </Link>
      </p>
    </Box>
  );
}

const Box = ({ children, ...rest }) => (
  <div className="rounded-control bg-card p-4 text-sm text-soft shadow-card" {...rest}>
    {children}
  </div>
);
