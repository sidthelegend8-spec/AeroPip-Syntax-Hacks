import { ProgressProvider } from "@/components/providers/ProgressProvider";
import { getCatalog } from "@/content";
import { PRIVATE_ROBOTS } from "@/lib/seo";

// Personal learning area: never indexed.
export const metadata = {
  robots: PRIVATE_ROBOTS,
};

export default function AppLayout({ children }) {
  return <ProgressProvider catalog={getCatalog()}>{children}</ProgressProvider>;
}
