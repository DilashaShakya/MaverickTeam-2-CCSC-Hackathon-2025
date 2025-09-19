import StudentDashboard from "./StudentDashboard";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  return <StudentDashboard params={resolvedParams} />;
}
