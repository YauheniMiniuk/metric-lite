'use client';

import { useEffect, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import styles from './DashboardSidebar.module.css';
import type { Dashboard, DashboardNavItem } from '@/entities/dashboard/model/dashboardDb';
import { useUIStore } from '@/shared/model/useUIStore';
import { DraggableTree } from '@/shared/ui/DraggableTree';
import type { TreeNode } from '@/shared/ui/DraggableTree';

type Props = {
  dashboard: Dashboard;
  activePageSlug?: string;
  basePath: string;
  onSelect: (pageSlug: string) => void;
};

const buildLink = (basePath: string, slug?: string | null) => {
  if (!slug) return undefined;
  const normalizedBase = basePath.endsWith('/') ? basePath.slice(0, -1) : basePath;
  return `${normalizedBase}/${slug}`.replace(/\/+/g, '/');
};

const mapNavToTree = (items: DashboardNavItem[], basePath: string): TreeNode[] =>
  items.map((item) => ({
    id: String(item.id),
    value: item.title,
    icon: item.icon ?? undefined,
    type: item.type ?? (item.children?.length ? 'group' : 'link'),
    link: item.slug ? buildLink(basePath, item.slug) : undefined,
    originalSlug: item.slug ?? null,
    slug: item.slug ?? null,
    sortIndex: item.sortIndex,
    parentId: item.parentId ?? null,
    children: item.children ? mapNavToTree(item.children, basePath) : undefined,
  }));

const flattenTreeWithSortIndex = (items: TreeNode[], parentId: string | null = null) => {
  let flat: Array<TreeNode & { sortIndex: number; parentId: string | null }> = [];
  items.forEach((item, index) => {
    const { children, ...rest } = item;
    flat.push({ ...rest, parentId, sortIndex: index });
    if (children?.length) {
      flat = flat.concat(flattenTreeWithSortIndex(children, String(item.id)));
    }
  });
  return flat;
};

const buildTreeFromFlatData = (flat: Array<TreeNode & { parentId: string | null }>): TreeNode[] => {
  const map = new Map<string, TreeNode & { children: TreeNode[] }>();
  const roots: Array<TreeNode & { children: TreeNode[] }> = [];
  flat.forEach((item) => map.set(String(item.id), { ...item, children: item.children ?? [] }));

  flat.forEach((item) => {
    const current = map.get(String(item.id));
    if (!current) return;
    if (item.parentId && map.has(String(item.parentId))) {
      map.get(String(item.parentId))!.children.push(current);
    } else {
      roots.push(current);
    }
  });

  return roots.map((node) => ({
    id: node.id,
    value: node.value,
    icon: node.icon,
    type: node.type,
    link: node.link,
    children: node.children,
    originalSlug: node.originalSlug,
    slug: node.slug,
  }));
};

export const DashboardSidebar = ({ dashboard, activePageSlug, basePath, onSelect }: Props) => {
  const { isDashboardSidebarCollapsed, toggleDashboardSidebar } = useUIStore();
  const [treeItems, setTreeItems] = useState<TreeNode[]>(() => mapNavToTree(dashboard.nav, basePath));
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTreeItems(mapNavToTree(dashboard.nav, basePath));
    setIsEditing(false);
  }, [dashboard, basePath]);

  const activeLink = activePageSlug ? buildLink(basePath, activePageSlug) : undefined;

  const handleSelect = (item: TreeNode) => {
    const pageSlug = item.originalSlug ?? item.slug;
    if (!pageSlug) return;
    onSelect(pageSlug);
  };

  const handleStructureChange = ({
    activeId,
    overId,
    parentId,
  }: {
    activeId: string;
    overId: string;
    parentId: string | null;
    depth: number;
  }) => {
    const flatItems = flattenTreeWithSortIndex(treeItems);
    const activeIndex = flatItems.findIndex(({ id }) => String(id) === activeId);
    const overIndex = flatItems.findIndex(({ id }) => String(id) === overId);
    if (activeIndex === -1 || overIndex === -1) return;

    const newFlat = arrayMove(flatItems, activeIndex, overIndex).map((item) =>
      String(item.id) === activeId ? { ...item, parentId } : item,
    );
    setTreeItems(buildTreeFromFlatData(newFlat));
  };

  const handleAddItem = () => {
    setTreeItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
        value: 'Новый элемент',
        link: `new-${Date.now()}`,
        type: 'link',
      },
    ]);
  };

  const handleEditItem = (updated: TreeNode) => {
    const updateRec = (items: TreeNode[]): TreeNode[] =>
      items.map((item) =>
        item.id === updated.id
          ? { ...item, ...updated }
          : { ...item, children: item.children ? updateRec(item.children) : item.children },
      );
    setTreeItems((prev) => updateRec(prev));
  };

  const handleRemoveItem = (id: string) => {
    const removeRec = (items: TreeNode[]): TreeNode[] =>
      items
        .filter((item) => item.id !== id)
        .map((item) => ({
          ...item,
          children: item.children ? removeRec(item.children) : item.children,
        }));
    setTreeItems((prev) => removeRec(prev));
  };

  return (
    <aside
      className={`${styles.sidebar} ${
        isDashboardSidebarCollapsed ? styles.collapsed : styles.expanded
      }`}
    >
      <div className={styles.header}>
        {!isDashboardSidebarCollapsed && (
          <div>
            <div className={styles.title}>{dashboard.title}</div>
            <div className={styles.caption}>
              {dashboard.isOfficial ? 'Официальный' : 'Личный'}
            </div>
          </div>
        )}

        <div className={styles.headerActions}>
          {!isDashboardSidebarCollapsed && (
            <button
              className={`${styles.actionBtn} ${isEditing ? styles.actionActive : ''}`}
              onClick={() => setIsEditing((prev) => !prev)}
            >
              {isEditing ? 'Готово' : 'Редактировать'}
            </button>
          )}

          <button className={styles.collapseBtn} onClick={toggleDashboardSidebar}>
            {isDashboardSidebarCollapsed ? '›' : '‹'}
          </button>
        </div>
      </div>

      <div className={styles.treeArea}>
        <DraggableTree
          items={treeItems}
          activeLink={activeLink}
          isEditable={isEditing}
          isSidebarClosed={isDashboardSidebarCollapsed}
          onStructureChange={handleStructureChange}
          onAddItem={handleAddItem}
          onEditItem={handleEditItem}
          onRemoveItem={handleRemoveItem}
          onSelect={handleSelect}
          pages={dashboard.pages.map((page) => ({
            id: String(page.id),
            title: page.title,
            slug: page.slug,
          }))}
          basePath={basePath}
        />
      </div>
    </aside>
  );
};

