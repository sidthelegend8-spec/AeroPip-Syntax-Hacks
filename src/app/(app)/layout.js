import { AppMessages } from "@/components/layout/AppMessages";
import { ConnectionStrip } from "@/components/layout/ConnectionStrip";
import { ProgressProvider } from "@/components/providers/ProgressProvider";
import { getCatalog } from "@/content";
import { PRIVATE_ROBOTS } from "@/lib/seo";

// Personal learning area: never indexed.
export const metadata = {
  robots: PRIVATE_ROBOTS,
};

// Pages here show a static skeleton, then render from progress stored in the browser, so a
// navigation may wait on that client-side load. Opt these segments out of instant-navigation checks.
export const instant = false;

export default function AppLayout({ children }) {
  return (
    <ProgressProvider catalog={getCatalog()}>
      <AppMessages />
      <ConnectionStrip>{children}</ConnectionStrip>
    </ProgressProvider>
  );
}
