/** The version this deployment was built as. Built once as a plain file, so asking for it costs nothing. */
export function GET() {
  return Response.json({ version: process.env.NEXT_PUBLIC_VERSION ?? null });
}
