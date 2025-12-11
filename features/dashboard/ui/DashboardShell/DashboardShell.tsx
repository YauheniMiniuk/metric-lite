'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardSidebar } from '@/widgets/DashboardSidebar/DashboardSidebar';
import {
  getDashboardBySlug,
  getHomePageSlug,
  getOfficialDashboard,
  type Dashboard,
} from '@/entities/dashboard/model/dashboardDb';
import { WelcomeBanner } from '../WelcomeBanner/WelcomeBanner';
import { StatsGrid } from '@/widgets/StatsGrid/StatsGrid';
import styles from './DashboardShell.module.css';
import { useUserStore } from '@/entities/session/model/useUserStore';
import { Header } from '@/widgets/Header/Header';

type DashboardShellProps = {
  dashboardSlug?: string;
  pageSlug?: string;
};

const buildPagePath = (dashboard: Dashboard | undefined, slug?: string) => {
  if (!dashboard || !slug) return undefined;
  const base = dashboard.isOfficial ? '' : `/workspace/dashboards/${dashboard.slug}`;
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  return `${normalizedBase}/${slug}`.replace(/\/+/g, '/');
};

export const DashboardShell = ({ dashboardSlug, pageSlug }: DashboardShellProps) => {
  const router = useRouter();
  const { user } = useUserStore();
  const isLimitedUser = user?.role === 'user';

  const dashboard = useMemo<Dashboard | undefined>(() => {
    if (isLimitedUser) {
      return getOfficialDashboard();
    }
    if (dashboardSlug) {
      return getDashboardBySlug(dashboardSlug);
    }
    return getOfficialDashboard();
  }, [dashboardSlug, isLimitedUser]);

  const homePageSlug = getHomePageSlug(dashboard) ?? dashboard?.pages[0]?.slug;
  const [activePageSlug, setActivePageSlug] = useState<string | undefined>(pageSlug ?? homePageSlug);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActivePageSlug(pageSlug ?? homePageSlug);
  }, [homePageSlug, pageSlug]);

  const activePage =
    dashboard?.pages.find((page) => page.slug === activePageSlug) ??
    dashboard?.pages.find((page) => page.slug === homePageSlug);

  const isPageNotFound = Boolean(pageSlug && !activePage);
  const activeLink = buildPagePath(dashboard, pageSlug ?? activePageSlug ?? homePageSlug);
  const basePath = dashboard?.isOfficial ? '' : `/workspace/dashboards/${dashboard?.slug ?? ''}`;

  const handleSelect = (slug: string) => {
    if (!dashboard) return;
    const nextPath = buildPagePath(dashboard, slug);
    if (nextPath) {
      setActivePageSlug(slug);
      router.push(nextPath);
    }
  };

  if (!dashboard) {
    return (
      <div className={styles.empty}>
        <h2>Дашборд не найден</h2>
        <p>Проверьте ссылку или выберите дашборд из списка в Workspace.</p>
      </div>
    );
  }

  const renderPageContent = () => {
    if (isPageNotFound) {
      return (
        <div className={styles.stub}>
          <div className={styles.stubBadge}>404</div>
          <h3>Страница не найдена</h3>
          <p className={styles.muted}>
            Страница «{pageSlug}» отсутствует в этом дашборде. Выберите другую страницу слева.
          </p>
        </div>
      );
    }

    if (dashboard.slug === 'official' && activePage?.slug === 'overview') {
      return (
        <div className={styles.contentWrapper}>
          <div className={styles.officialBlock}>
            <div className={styles.bannerRow}>
              <WelcomeBanner />
            </div>
            <StatsGrid />

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Последние проекты</h2>
              <div className={styles.card}>
                <p>Пока нет активных проектов. Начните с создания нового.</p>
              </div>
            </section>
          </div>
        </div>
      );
    }

    return (
      <div className={styles.stub}>
        <div className={styles.stubBadge}>Заглушка</div>
        <h3>{activePage?.title}</h3>
        <p>{activePage?.description}</p>
        <p className={styles.muted}>Страница еще в разработке.</p>
      </div>
    );
  };

  const navItems =
    dashboard.nav?.length && dashboard.nav.length > 0
      ? dashboard.nav
      : dashboard.pages.map((page, index) => ({
          id: page.id,
          title: page.title,
          type: 'link' as const,
          slug: page.slug,
          sortIndex: index,
          parentId: null,
        }));

  return (
    <div className={styles.shell}>
      <DashboardSidebar
        dashboard={{ ...dashboard, nav: navItems }}
        activePageSlug={activePageSlug}
        basePath={basePath}
        onSelect={handleSelect}
      />

      <div className={styles.content}>
        <Header />
        {renderPageContent()}
      </div>
    </div>
  );
};

