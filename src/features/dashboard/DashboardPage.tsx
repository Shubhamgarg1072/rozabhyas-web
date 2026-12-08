import { useAuthStore } from "@/features/auth/authStore";
import { PageHeader } from "@/shared/components/PageHeader";

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  return <PageHeader title={`Namaste, ${user?.name ?? ""}`} />;
}
