import { AdminDashboardSkeleton } from "@/components/loading/admin-skeletons";

/** Fallback umum area admin (mis. redirect /admin). Segmen lain punya loading sendiri. */
export default function AdminLoading() {
  return <AdminDashboardSkeleton tone="light" />;
}
