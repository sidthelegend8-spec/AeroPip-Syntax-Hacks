import { MetarDecoderLabContent } from "@/components/lab/LabPages";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "METAR decoder: read an airport weather report group by group",
  description:
    "Pick one of six example METARs and tap each group to see what it means in plain words: wind, visibility, weather, clouds, temperature and altimeter, plus the VFR, MVFR, IFR or LIFR flight category.",
  path: "/lab/metar-decoder",
});

export default function MetarDecoderLabPage() {
  return <MetarDecoderLabContent />;
}
