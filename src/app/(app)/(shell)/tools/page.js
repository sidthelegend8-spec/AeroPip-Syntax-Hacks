import { ToolsIndex } from "@/components/lab/ToolsIndex";

export const metadata = { title: "Tools" };

// Inside the app shell, which waits for browser progress to load; see the (app) layout.
export const instant = false;

export default function ToolsPage() {
  return <ToolsIndex />;
}
