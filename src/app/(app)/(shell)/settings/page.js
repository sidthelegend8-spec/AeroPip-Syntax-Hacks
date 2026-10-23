import { SettingsPanel } from "@/components/settings/SettingsPanel";

export const metadata = { title: "Settings" };

// Renders from progress stored in the browser after a static skeleton; see the (app) layout.
export const instant = false;

export default function SettingsPage() {
  return <SettingsPanel />;
}
