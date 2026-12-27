import { LessonList } from "@/components/lesson/LessonList";
import { Page } from "@/components/ui/Page";
import { LESSONS } from "@/content/course";

export const metadata = { title: "Lessons", description: "Ten short lessons on weight and balance and airplane performance." };

export default function LessonsPage() {
  return (
    <Page title="Ten lessons behind the numbers" intro="Why loading matters, how to work out the balance point, and what heat, height and wind do to a takeoff. Start anywhere.">
      <LessonList lessons={LESSONS.map(({ id, title, summary, estimatedMinutes }) => ({ id, title, summary, minutes: estimatedMinutes }))} />
    </Page>
  );
}
