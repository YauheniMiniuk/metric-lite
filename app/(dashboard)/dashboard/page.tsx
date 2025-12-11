import { redirect } from 'next/navigation';
import { getHomePageSlug, getOfficialDashboard } from '@/entities/dashboard/model/dashboardDb';

export default function DashboardPage() {
  const dashboard = getOfficialDashboard();
  const homeSlug = getHomePageSlug(dashboard) ?? 'overview';
  redirect(`/${homeSlug}`);
}