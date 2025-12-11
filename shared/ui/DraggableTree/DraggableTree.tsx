'use client';

import { useMemo } from 'react';
import {
  closestCenter,
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { usePathname } from 'next/navigation';
import { createPortal } from 'react-dom';
import { SortableTreeItem } from './components/SortableTreeItem';
import { TreeItem } from './components/TreeItem';
import { EditModal } from './components/EditModal';
import styles from './DraggableTree.module.css';
import { getProjection } from './utils/projection';
import {
  findItemInTree,
  flattenTree,
  getChildCount,
  getInitialCollapsedState,
  isDescendantActive,
} from './utils/tree';
import { useTreeState } from './hooks/useTreeState';
import { useDndHandlers } from './hooks/useDndHandlers';
import type { TreeNode } from './types';

const INDENTATION_WIDTH = 30;

type StructureChangePayload = {
  activeId: string;
  overId: string;
  depth: number;
  parentId: string | null;
};

type Props = {
  items: TreeNode[];
  onStructureChange: (payload: StructureChangePayload) => void;
  onAddItem: () => void;
  onEditItem: (item: TreeNode) => void;
  onRemoveItem: (id: string) => void;
  isEditable?: boolean;
  isSidebarClosed?: boolean;
  pages?: Array<{ id: string; title: string; slug: string }>;
  onCreatePage?: (title: string) => Promise<{ title: string; slug: string } | null | undefined>;
  basePath?: string;
  activeLink?: string;
  onSelect?: (item: TreeNode) => void;
};

export function DraggableTree({
  items = [],
  onStructureChange,
  onAddItem,
  onEditItem,
  onRemoveItem,
  isEditable = false,
  isSidebarClosed = false,
  pages = [],
  onCreatePage,
  basePath,
  activeLink,
  onSelect,
}: Props) {
  const pathname = decodeURIComponent(usePathname() ?? '');

  const initialCollapsedState = useMemo(() => getInitialCollapsedState(items), [items]);
  const { editingItem, collapsedState, handleCollapse, handleEdit, handleCloseModal, handleSaveEdit } =
    useTreeState(onEditItem, initialCollapsedState);

  const { activeId, overId, offsetLeft, handleDragStart, handleDragMove, handleDragOver, resetState } =
    useDndHandlers();

  const flattenedItems = useMemo(() => {
    if (isSidebarClosed) {
      return items.map((item, index) => ({ ...item, parentId: null, depth: 0, index }));
    }
    return flattenTree(items, collapsedState);
  }, [items, collapsedState, isSidebarClosed]);

  const projected = useMemo(
    () => getProjection(flattenedItems, activeId, overId, offsetLeft, INDENTATION_WIDTH),
    [flattenedItems, activeId, overId, offsetLeft],
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    resetState();
    if (projected && over && over.id && active.id !== over.id) {
      onStructureChange({
        activeId: String(active.id),
        overId: String(over.id),
        depth: projected.depth,
        parentId: projected.parentId ?? null,
      });
    }
  };

  const handleDragCancel = () => {
    resetState();
  };

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 10 } }));
  const sortedIds = useMemo(() => flattenedItems.map(({ id }) => id), [flattenedItems]);
  const activeItem = activeId ? flattenedItems.find(({ id }) => id === activeId) : null;

  return (
    <>
      <ul className={styles.treeList}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragMove={handleDragMove}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <SortableContext items={sortedIds} strategy={verticalListSortingStrategy}>
            {flattenedItems.map((item) => {
              const decodedPathname = activeLink ?? pathname;
              const isActive = decodedPathname === (item.link ?? '');

              const originalItem = findItemInTree(items, item.id);
              const hasActiveDescendant = originalItem
                ? isDescendantActive(originalItem, decodedPathname)
                : false;

              const isEditingActive =
                item.link &&
                item.link.includes('/page/') &&
                decodedPathname.includes('/editor/') &&
                decodedPathname.split('/').pop() === item.link.split('/').pop();

              return (
                <SortableTreeItem
                  key={item.id}
                  item={item}
                  depth={item.id === activeId && projected ? projected.depth : item.depth}
                  isActive={isActive}
                  isEditingActive={isEditingActive}
                  indentationWidth={INDENTATION_WIDTH}
                  collapsed={!!collapsedState[item.id]}
                  childCount={item.children?.length ?? 0}
                  onCollapse={handleCollapse}
                  onRemove={onRemoveItem}
                  onEdit={handleEdit}
                  isEditable={isEditable}
                  isSidebarClosed={isSidebarClosed}
                  hasActiveDescendant={hasActiveDescendant}
                  currentPathname={decodedPathname}
                  onSelect={onSelect}
                />
              );
            })}
            {createPortal(
              <DragOverlay dropAnimation={null} wrapperElement="li">
                {activeId && activeItem ? (
                  <TreeItem
                    item={activeItem}
                    depth={activeItem.depth}
                    clone
                    childCount={getChildCount(items, activeId)}
                    indentationWidth={INDENTATION_WIDTH}
                    isEditable={isEditable}
                    isSidebarClosed={isSidebarClosed}
                    isActive={false}
                    isEditingActive={false}
                    ghost
                    handleProps={{}}
                    currentPathname={pathname}
                    hasActiveDescendant={false}
                    collapsed={false}
                    onCollapse={() => {}}
                    onRemove={() => {}}
                    onEdit={() => {}}
                  />
                ) : null}
              </DragOverlay>,
              document.body,
            )}
          </SortableContext>
        </DndContext>
      </ul>

      {isEditable && (
        <button onClick={onAddItem} className={styles.addItemButton}>
          + Добавить пункт
        </button>
      )}

      {editingItem && (
        <EditModal
          item={editingItem}
          onSave={handleSaveEdit}
          onClose={handleCloseModal}
          pages={pages}
          onCreatePage={onCreatePage}
          basePath={basePath}
        />
      )}
    </>
  );
}

