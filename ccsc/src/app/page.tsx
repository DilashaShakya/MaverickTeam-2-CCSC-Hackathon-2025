// src/app/student/[id]/page.tsx

import StudentDashboard from "./student/[id]/StudentDashboard";




export default function Page({ params }: { params: { id: string } }) {
  // For now: we ignore params.id and render the mock dashboard
  return <StudentDashboard />;
}
