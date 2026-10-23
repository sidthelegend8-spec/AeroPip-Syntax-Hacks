import { CurriculumIndex } from "@/components/curriculum/CurriculumIndex";

export const metadata = { title: "Curriculum" };

// Renders from progress stored in the browser after a static skeleton; see the (app) layout.
export const instant = false;

export default function LessonsPage() {
  return <CurriculumIndex />;
}
