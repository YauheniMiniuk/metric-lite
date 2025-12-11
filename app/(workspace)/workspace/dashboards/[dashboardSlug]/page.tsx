import { redirect } from 'next/navigation';
import { getDashboardBySlug, getHomePageSlug } from '@/entities/dashboard/model/dashboardDb';

type Props = {
  params: { dashboardSlug: string };
};

export default function WorkspaceDashboardRedirect({ params }: Props) {
  const dashboard = getDashboardBySlug(params.dashboardSlug);
  if (!dashboard) {
    redirect('/workspace/dashboards');
  }

  const homeSlug = getHomePageSlug(dashboard) ?? dashboard.pages[0]?.slug ?? '';
  redirect(`/workspace/dashboards/${dashboard.slug}/${homeSlug}`);
}

export async function generateStaticParams() {
  return [];
}

