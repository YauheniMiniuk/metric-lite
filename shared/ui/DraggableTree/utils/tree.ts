import type { FlattenedTreeNode, TreeNode } from '../types';

export function flattenTree(
  items: TreeNode[],
  collapsedState: Record<string, boolean> = {},
): FlattenedTreeNode[] {
  const collapsedItemIds = new Set(
    Object.keys(collapsedState).filter((id) => collapsedState[id]),
  );

  function buildVisibleTree(
    currentItems: TreeNode[],
    parentId: string | number | null = null,
    depth = 0,
  ): FlattenedTreeNode[] {
    if (!Array.isArray(currentItems)) return [];

    const result: FlattenedTreeNode[] = [];
    currentItems.forEach((item, index) => {
      const newItem: FlattenedTreeNode = { ...item, parentId, depth, index };
      result.push(newItem);

      if (item.children?.length && !collapsedItemIds.has(String(item.id))) {
        result.push(...buildVisibleTree(item.children, item.id, depth + 1));
      }
    });
    return result;
  }

  return buildVisibleTree(items);
}

function findItemDeep(items: TreeNode[], itemId: string): TreeNode | null {
  for (const item of items) {
    if (String(item.id) === itemId) return item;
    if (item.children) {
      const found = findItemDeep(item.children, itemId);
      if (found) return found;
    }
  }
  return null;
}

export function getChildCount(items: TreeNode[], itemId: string) {
  const item = findItemDeep(items, itemId);
  return item?.children?.length ?? 0;
}

export const getInitialCollapsedState = (items: TreeNode[]) => {
  const collapsed: Record<string, boolean> = {};

  const findParents = (nodes: TreeNode[]) => {
    for (const node of nodes) {
      if (node.children && node.children.length > 0) {
        collapsed[String(node.id)] = true;
        findParents(node.children);
      }
    }
  };

  findParents(items);
  return collapsed;
};

export function isDescendantActive(item: TreeNode, pathname: string) {
  if (item.link === pathname) {
    return true;
  }

  if (Array.isArray(item.children)) {
    return item.children.some((child) => isDescendantActive(child, pathname));
  }

  return false;
}

export function findItemInTree(items: TreeNode[], itemId: string): TreeNode | null {
  for (const item of items) {
    if (String(item.id) === itemId) return item;
    if (item.children) {
      const found = findItemInTree(item.children, itemId);
      if (found) return found;
    }
  }
  return null;
}

export const buildTreeFromFlatData = (items: FlattenedTreeNode[]): TreeNode[] => {
  const map = new Map<string, TreeNode & { children: TreeNode[] }>();
  const roots: Array<TreeNode & { children: TreeNode[] }> = [];
  items.forEach((item) => {
    map.set(String(item.id), { ...item, children: [] });
  });

  items.forEach((item) => {
    const current = map.get(String(item.id));
    if (!current) return;
    if (item.parentId && map.has(String(item.parentId))) {
      map.get(String(item.parentId))!.children.push(current);
    } else {
      roots.push(current);
    }
  });

  const strip = (node: TreeNode & { children: TreeNode[] }): TreeNode => ({
    id: node.id,
    value: node.value,
    icon: node.icon,
    type: node.type,
    link: node.link,
    slug: node.slug,
    originalSlug: node.originalSlug,
    children: node.children?.map(strip),
    parentId: node.parentId ?? null,
    sortIndex: node.sortIndex,
  });

  return roots.map(strip);
};

