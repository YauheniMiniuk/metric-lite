export type Page = {
  id: number;
  slug: string;
  title: string;
  description?: string;
  badge?: string;
  dashboardId: number;
};

export type DashboardNavItem = {
  id: number;
  title: string;
  type: 'link' | 'group' | 'separator';
  parentId?: number | null;
  sortIndex: number;
  slug?: string | null;
  icon?: string | null;
  children?: DashboardNavItem[];
  isEditablePage?: boolean;
};

export type Dashboard = {
  id: number;
  slug: string;
  title: string;
  isOfficial?: boolean;
  homePageId: number;
  pages: Page[];
  nav: DashboardNavItem[];
};

const dashboards: Dashboard[] = [
  {
    id: 1,
    slug: 'official',
    title: 'Официальный дашборд',
    isOfficial: true,
    homePageId: 101,
    pages: [
      {
        id: 101,
        slug: 'overview',
        title: 'Обзор',
        description: 'Ключевые метрики и быстрый обзор команды.',
        badge: 'Live',
        dashboardId: 1,
      },
      {
        id: 102,
        slug: 'reports',
        title: 'Отчеты',
        description: 'Готовые отчеты команды — в разработке.',
        dashboardId: 1,
      },
      {
        id: 103,
        slug: 'team',
        title: 'Команда',
        description: 'Статусы участников и активность — скоро появится.',
        dashboardId: 1,
      },
    ],
    nav: [
      {
        id: 1001,
        title: 'Обзор',
        type: 'link',
        slug: 'overview',
        icon: '🏠',
        sortIndex: 0,
        parentId: null,
      },
      {
        id: 1002,
        title: 'Отчеты',
        type: 'group',
        icon: '📑',
        sortIndex: 1,
        parentId: null,
        children: [
          { id: 1003, title: 'Список', type: 'link', slug: 'reports', icon: '📄', sortIndex: 0, parentId: 1002 },
          {
            id: 1004,
            title: 'Шаблоны',
            type: 'link',
            slug: 'reports',
            icon: '🧩',
            sortIndex: 1,
            parentId: 1002,
          },
        ],
      },
      {
        id: 1005,
        title: 'Команда',
        type: 'group',
        icon: '👥',
        sortIndex: 2,
        parentId: null,
        children: [
          { id: 1006, title: 'Статусы', type: 'link', slug: 'team', icon: '✅', sortIndex: 0, parentId: 1005 },
          { id: 1007, title: 'Нагрузка', type: 'link', slug: 'team', icon: '⚙️', sortIndex: 1, parentId: 1005 },
        ],
      },
    ],
  },
  {
    id: 2,
    slug: 'marketing',
    title: 'Маркетинг',
    homePageId: 201,
    pages: [
      {
        id: 201,
        slug: 'performance',
        title: 'Performance',
        description: 'Следим за рекламными кампаниями и CPA.',
        dashboardId: 2,
      },
      {
        id: 202,
        slug: 'creatives',
        title: 'Креативы',
        description: 'Библиотека креативов и сравнение CTR.',
        dashboardId: 2,
      },
    ],
    nav: [
      {
        id: 2001,
        title: 'Performance',
        type: 'link',
        slug: 'performance',
        icon: '📊',
        sortIndex: 0,
        parentId: null,
      },
      {
        id: 2002,
        title: 'Креативы',
        type: 'link',
        slug: 'creatives',
        icon: '🎨',
        sortIndex: 1,
        parentId: null,
      },
    ],
  },
  {
    id: 3,
    slug: 'product',
    title: 'Продукт',
    homePageId: 301,
    pages: [
      {
        id: 301,
        slug: 'activation',
        title: 'Активация',
        description: 'Воронка онбординга и активации пользователей.',
        dashboardId: 3,
      },
      {
        id: 302,
        slug: 'retention',
        title: 'Ретеншен',
        description: 'Когортный анализ и возврат пользователей.',
        dashboardId: 3,
      },
    ],
    nav: [
      {
        id: 3001,
        title: 'Активация',
        type: 'link',
        slug: 'activation',
        icon: '🚀',
        sortIndex: 0,
        parentId: null,
      },
      {
        id: 3002,
        title: 'Ретеншен',
        type: 'link',
        slug: 'retention',
        icon: '📈',
        sortIndex: 1,
        parentId: null,
      },
    ],
  },
];

export const getDashboardById = (id?: number) => dashboards.find((item) => item.id === id);

export const getDashboardBySlug = (slug?: string) => dashboards.find((item) => item.slug === slug);

export const getOfficialDashboard = () => dashboards.find((item) => item.isOfficial) ?? dashboards[0];

export const getPersonalDashboards = () => dashboards.filter((item) => !item.isOfficial);

export const getAllDashboards = () => dashboards;

export const getHomePageSlug = (dashboard?: Dashboard) =>
  dashboard?.pages.find((page) => page.id === dashboard.homePageId)?.slug ?? dashboard?.pages[0]?.slug;

export const getPageBySlug = (dashboardSlug: string, pageSlug: string) => {
  const dashboard = getDashboardBySlug(dashboardSlug);
  if (!dashboard) return undefined;
  return dashboard.pages.find((page) => page.slug === pageSlug);
};

