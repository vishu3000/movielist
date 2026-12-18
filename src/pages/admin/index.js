import AdminDashboard from "@/components/admin/AdminDashboard";
import { getAdminSession } from "@/lib/adminSession";

export default function AdminPage() {
  return <AdminDashboard />;
}

// Non-admins (and signed-out visitors) get a plain 404.
export async function getServerSideProps({ req, res }) {
  const session = await getAdminSession(req, res);
  if (!session) return { notFound: true };
  return { props: {} };
}
