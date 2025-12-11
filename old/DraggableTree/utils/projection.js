import { arrayMove } from '@dnd-kit/sortable';

// Грязная функция с сайд-эффектом, оставлена как есть, чтобы не менять логику
let _revertLastChanges = () => {};

function getDragDepth(offset, indentationWidth) {
  return Math.round(offset / indentationWidth);
}

export function getProjection(items, activeId, overId, dragOffset, indentationWidth) {
  _revertLastChanges();
  _revertLastChanges = () => {};

  if (!activeId || !overId) return null;

  const overItemIndex = items.findIndex(({ id }) => id === overId);
  const activeItemIndex = items.findIndex(({ id }) => id === activeId);
  const activeItem = items[activeItemIndex];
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

  const isLast = (nextItem?.depth ?? -1) < depth;

  function getParentId() {
    if (depth === 0 || !previousItem) return null;
    if (depth === previousItem.depth) return previousItem.parentId;
    if (depth > previousItem.depth) return previousItem.id;
    const newParent = newItems
      .slice(0, overItemIndex)
      .reverse()
      .find((item) => item.depth === depth)?.parentId;
    return newParent ?? null;
  }

  const parentId = getParentId();
  const parent = parentId ? items.find((it) => it.id === parentId) : null;

  if (parent && parent.isLast) {
    _revertLastChanges = () => {
      parent.isLast = true;
    };
    parent.isLast = false;
  }

  return { depth, parentId, parent, isLast };
}