export type TreeNodeType = 'link' | 'group' | 'separator';

export type TreeNode = {
  id: string | number;
  value: string;
  icon?: string | null;
  type?: TreeNodeType;
  link?: string | null;
  slug?: string | null;
  originalSlug?: string | null;
  children?: TreeNode[];
  parentId?: string | number | null;
  sortIndex?: number;
  isEditablePage?: boolean;
  dashboardId?: number;
};

export type FlattenedTreeNode = TreeNode & {
  parentId: string | number | null;
  depth: number;
  index: number;
};

