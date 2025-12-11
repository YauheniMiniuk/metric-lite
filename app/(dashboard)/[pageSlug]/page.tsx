import { AuthGate } from '@/features/auth/ui/AuthGate/AuthGate';
import { DashboardShell } from '@/features/dashboard/ui/DashboardShell/DashboardShell';
import { getOfficialDashboard } from '@/entities/dashboard/model/dashboardDb';

type Props = {
  params: { pageSlug: string };
};

export default function OfficialDashboardPage({ params }: Props) {
  const official = getOfficialDashboard();
  return (
    <AuthGate>
      <DashboardShell dashboardSlug={official.slug} pageSlug={params.pageSlug} />
    </AuthGate>
  );
}

export async function generateStaticParams() {
  const official = getOfficialDashboard();
  return official.pages.map((page) => ({
    pageSlug: page.slug,
  }));
}



