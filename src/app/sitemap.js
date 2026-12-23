import { getSubjects } from "@/content";
import { SITE } from "@/lib/seo";

// Public, indexable pages only. Personal pages (/learn, /practice, /progress, /settings) are excluded.
export default function sitemap() {
  const fixed = ["", "/curriculum", "/lab", "/lab/four-forces", "/lab/route-planner", "/lab/airspace-explorer", "/lab/metar-decoder", "/lab/load-and-balance-lab", "/lab/radio-practice", "/disclaimer", "/privacy", "/terms"];
  const subjects = getSubjects();
  return [
    ...fixed.map((path) => ({ url: `${SITE.url}${path}`, changeFrequency: "monthly", priority: path === "" ? 1 : 0.6 })),
    ...subjects.map((s) => ({ url: `${SITE.url}/curriculum/${s.id}`, changeFrequency: "monthly", priority: 0.8 })),
    ...subjects.flatMap((s) => s.lessons.map((l) => ({ url: `${SITE.url}/curriculum/${s.id}/${l.id}`, changeFrequency: "monthly", priority: 0.7 }))),
  ];
}
