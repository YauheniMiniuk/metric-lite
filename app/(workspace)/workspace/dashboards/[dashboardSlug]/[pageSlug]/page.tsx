import { AuthGate } from '@/features/auth/ui/AuthGate/AuthGate';
import { DashboardShell } from '@/features/dashboard/ui/DashboardShell/DashboardShell';
import { getAllDashboards } from '@/entities/dashboard/model/dashboardDb';

type Props = {
  params: { dashboardSlug: string; pageSlug: string };
};

export default function WorkspaceDashboardPage({ params }: Props) {
  return (
    <AuthGate allowedRoles={['creator', 'admin']}>
      <DashboardShell dashboardSlug={params.dashboardSlug} pageSlug={params.pageSlug} />
    </AuthGate>
  );
}

export async function generateStaticParams() {
  return getAllDashboards().flatMap((dashboard) =>
    dashboard.pages.map((page) => ({
      dashboardSlug: dashboard.slug,
      pageSlug: page.slug,
    })),
  );
}



