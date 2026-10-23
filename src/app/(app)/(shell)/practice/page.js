import { PracticeCenter } from "@/components/practice/PracticeCenter";

export const metadata = { title: "Practice" };

// Renders from progress stored in the browser after a static skeleton; see the (app) layout.
export const instant = false;

export default function PracticePage() {
  return <PracticeCenter />;
}
