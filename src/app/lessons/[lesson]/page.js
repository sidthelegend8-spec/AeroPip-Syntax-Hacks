import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@/components/icons";
import { Lesson } from "@/components/lesson/Lesson";
import { LESSONS, lessonById } from "@/content/course";

export const dynamicParams = false;
export const generateStaticParams = () => LESSONS.map(({ id }) => ({ lesson: id }));

export async function generateMetadata({ params }) {
  const lesson = lessonById((await params).lesson);
  return lesson && { title: lesson.title, description: lesson.summary };
}

export default async function LessonPage({ params }) {
  const lesson = lessonById((await params).lesson);
  if (!lesson) notFound();
  const { id, title, objective, steps, practiceQuestions, references } = lesson;
  const next = LESSONS[LESSONS.indexOf(lesson) + 1];
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <Link href="/lessons" className="inline-flex min-h-11 items-center gap-2 font-semibold text-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> All lessons
      </Link>
      <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">{title}</h1>
      <p className="mb-6 mt-3 leading-relaxed text-soft">{objective}</p>
      <Lesson key={id} lesson={{ id, steps, practiceQuestions }} next={next && { id: next.id, title: next.title }} />
      <details className="mt-12 border-t border-hair pt-4 text-soft">
        <summary className="min-h-11 cursor-pointer content-center font-semibold">Where this lesson comes from</summary>
        <ul className="mt-1 list-disc space-y-1 pl-5 leading-relaxed">
          {references.map(({ title: name, docId, url, section }) => (
            <li key={docId + section}>
              <a href={url} className="inline-block py-1 font-semibold text-link hover:underline">
                {name}
              </a>
              {` (${docId})`}
              {section && `, ${section}`}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
