import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@/components/icons";
import { Mission } from "@/components/radio/Mission";
import { LINES, MISSIONS, lineIdsOf } from "@/content/radio";

export const dynamicParams = false;
export const generateStaticParams = () => MISSIONS.map(({ id }) => ({ mission: id }));

const find = async (params) => {
  const { mission } = await params;
  return MISSIONS.findIndex((m) => m.id === mission);
};

export async function generateMetadata({ params }) {
  const mission = MISSIONS[await find(params)];
  return mission && { title: `${mission.title}: radio mission`, description: mission.summary };
}

export default async function MissionPage({ params }) {
  const place = await find(params);
  const mission = MISSIONS[place];
  if (!mission) notFound();
  const after = MISSIONS[place + 1];
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <Link href="/radio" className="inline-flex min-h-11 items-center gap-2 font-semibold text-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> All missions
      </Link>
      <h1 className="mb-4 mt-1 text-3xl font-semibold sm:text-4xl">{mission.title}</h1>
      <Mission key={mission.id} mission={mission} lines={Object.fromEntries(lineIdsOf(mission).map((id) => [id, LINES[id]]))} next={after && { id: after.id, title: after.title }} />
    </div>
  );
}
