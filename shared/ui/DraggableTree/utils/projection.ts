import { arrayMove } from '@dnd-kit/sortable';
import type { FlattenedTreeNode } from '../types';

let revertLastChanges: () => void = () => {};

const getDragDepth = (offset: number, indentationWidth: number) =>
  Math.round(offset / indentationWidth);

export function getProjection(
  items: FlattenedTreeNode[],
  activeId: string | null,
  overId: string | null,
  dragOffset: number,
  indentationWidth: number,
) {
  revertLastChanges();
  revertLastChanges = () => {};

  if (!activeId || !overId) return null;

  const overItemIndex = items.findIndex(({ id }) => id === overId);
  const activeItemIndex = items.findIndex(({ id }) => id === activeId);
  const activeItem = items[activeItemIndex];
  if (!activeItem) return null;

  const newItems = arrayMove(items, activeItemIndex, overItemIndex);
  const previousItem = newItems[overItemIndex - 1];
  const nextItem = newItems[overItemIndex + 1];
  const dragDepth = getDragDepth(dragOffset, indentationWidth);
  const projectedDepth = activeItem.depth + dragDepth;
  const maxDepth = (previousItem?.depth ?? -1) + 1;
  const minDepth = nextItem?.depth ?? 0;
  let depth = projectedDepth;

  if (depth >= maxDepth) {
    depth = maxDepth;
  } else if (depth < minDepth) {
    depth = minDepth;
  }

  const getParentId = () => {
    if (depth === 0 || !previousItem) return null;
    if (depth === previousItem.depth) return previousItem.parentId;
    if (depth > previousItem.depth) return previousItem.id;
    const newParent = newItems
      .slice(0, overItemIndex)
      .reverse()
      .find((item) => item.depth === depth)?.parentId;
    return newParent ?? null;
  };

  const parentId = getParentId();
  const parent = parentId
    ? (items.find((it) => it.id === parentId) as (FlattenedTreeNode & { isLast?: boolean }) | undefined)
    : null;

  if (parent && parent.isLast) {
    revertLastChanges = () => {
      parent.isLast = true;
    };
    parent.isLast = false;
  }

  return { depth, parentId, parent, isLast: parent?.isLast };
}

