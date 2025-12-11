import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { TreeItem } from './TreeItem';

const animateLayoutChanges = ({ isSorting, isDragging }) => !(isSorting || isDragging);

export const SortableTreeItem = ({ id, depth, isActive, isEditingActive, currentPathname, hasActiveDescendant, ...props }) => {
  const {
    attributes,
    isDragging,
    listeners,
    setDraggableNodeRef,
    setDroppableNodeRef,
    transform,
    transition,
  } = useSortable({ id, animateLayoutChanges, disabled: !props.isEditable });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition: transition ?? undefined,
  };

  return (
    <TreeItem
      ref={setDraggableNodeRef}
      wrapperRef={setDroppableNodeRef}
      style={style}
      depth={depth}
      isActive={isActive}
      isEditingActive={isEditingActive}
      ghost={isDragging}
      handleProps={{ ...attributes, ...listeners }}
      currentPathname={currentPathname}
      hasActiveDescendant={hasActiveDescendant}
      {...props}
    />
  );
};