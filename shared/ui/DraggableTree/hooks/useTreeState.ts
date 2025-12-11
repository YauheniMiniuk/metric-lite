'use client';

import { useCallback, useState } from 'react';
import type { TreeNode } from '../types';

export const useTreeState = (
  onEditItem: (item: TreeNode) => void,
  initialCollapsedState: Record<string, boolean>,
) => {
  const [editingItem, setEditingItem] = useState<TreeNode | null>(null);
  const [collapsedState, setCollapsedState] =
    useState<Record<string, boolean>>(initialCollapsedState || {});

  const handleCollapse = useCallback((id: string) => {
    setCollapsedState((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const handleEdit = useCallback((item: TreeNode) => {
    setEditingItem(item);
  }, []);

  const handleCloseModal = useCallback(() => {
    setEditingItem(null);
  }, []);

  const handleSaveEdit = useCallback(
    (updatedItem: TreeNode) => {
      onEditItem(updatedItem);
      setEditingItem(null);
    },
    [onEditItem],
  );

  return {
    editingItem,
    collapsedState,
    handleCollapse,
    handleEdit,
    handleCloseModal,
    handleSaveEdit,
  };
};

