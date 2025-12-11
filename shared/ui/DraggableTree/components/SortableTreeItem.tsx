'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { TreeItem } from './TreeItem';
import type { FlattenedTreeNode, TreeNode } from '../types';

type Props = {
  item: FlattenedTreeNode;
  depth: number;
  childCount: number;
  indentationWidth: number;
  collapsed: boolean;
  isActive: boolean;
  isEditingActive: boolean;
  hasActiveDescendant: boolean;
  isEditable: boolean;
  isSidebarClosed: boolean;
  currentPathname: string;
  onCollapse: (id: string) => void;
  onRemove: (id: string) => void;
  onEdit: (item: TreeNode) => void;
  onSelect?: (item: TreeNode) => void;
};

const animateLayoutChanges = ({ isSorting, isDragging }: { isSorting: boolean; isDragging: boolean }) =>
  !(isSorting || isDragging);

export const SortableTreeItem = ({
  item,
  depth,
  childCount,
  indentationWidth,
  collapsed,
  isActive,
  isEditingActive,
  hasActiveDescendant,
  isEditable,
  isSidebarClosed,
  currentPathname,
  onCollapse,
  onRemove,
  onEdit,
  onSelect,
}: Props) => {
  const {
    attributes,
    isDragging,
    listeners,
    setDraggableNodeRef,
    setDroppableNodeRef,
    transform,
    transition,
  } = useSortable({ id: String(item.id), animateLayoutChanges, disabled: !isEditable });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition: transition ?? undefined,
  };

  return (
    <TreeItem
      ref={setDraggableNodeRef}
      wrapperRef={setDroppableNodeRef}
      style={style}
      item={item}
      depth={depth}
      isActive={isActive}
      isEditingActive={isEditingActive}
      ghost={isDragging}
      handleProps={{ ...attributes, ...listeners }}
      currentPathname={currentPathname}
      hasActiveDescendant={hasActiveDescendant}
      indentationWidth={indentationWidth}
      collapsed={collapsed}
      childCount={childCount}
      isEditable={isEditable}
      isSidebarClosed={isSidebarClosed}
      onCollapse={onCollapse}
      onRemove={onRemove}
      onEdit={onEdit}
      onSelect={onSelect}
    />
  );
};

