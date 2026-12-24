import { TaxiingScene } from "./scenes";

/** For waits longer than half a second. Quick pages never show it. The timing is CSS, so it works before any script runs. */
export function LoadingScreen({ title = "Getting your page ready", as: Tag = "main" }) {
  return (
    <Tag role="status" className={`grid animate-late place-items-center overflow-hidden bg-ground px-4 text-center ${Tag === "main" ? "min-h-dvh flex-1" : "min-h-[70dvh]"}`}>
      <div className="w-full max-w-md">
        <TaxiingScene />
        <p className="mt-4 text-lg font-semibold text-ink">{title}</p>
        <p className="mt-1 min-h-12 animate-very-late text-soft">Still working. Your connection may be slow.</p>
      </div>
    </Tag>
  );
}
