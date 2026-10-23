import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { getLesson, getNextLesson, getSubject, getSubjects } from "@/content";

// Renders from progress stored in the browser after a static skeleton; see the (app) layout.
export const instant = false;

export function generateStaticParams() {
  return getSubjects().flatMap((s) => s.lessons.map((l) => ({ subject: s.id, lesson: l.id })));
}

export async function generateMetadata({ params }) {
  const { subject, lesson } = await params;
  const l = getLesson(subject, lesson);
  return { title: l ? `${l.title} lesson` : "Lesson" };
}

export default async function LessonPage({ params }) {
  const { subject: subjectId, lesson: lessonId } = await params;
  const subject = getSubject(subjectId);
  const lesson = getLesson(subjectId, lessonId);
  if (!subject || !lesson) notFound();
  const next = getNextLesson(subjectId, lessonId);
  return (
    <LessonPlayer
      lesson={lesson}
      subject={{ id: subject.id, title: subject.title, shortTitle: subject.shortTitle }}
      nextLesson={next ? { id: next.id, title: next.title } : null}
    />
  );
}
