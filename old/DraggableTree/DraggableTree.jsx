import React, { useMemo } from 'react';
import { createPortal } from 'react-dom';
import { closestCenter, DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useLocation } from 'react-router-dom';

import styles from './DraggableTree.module.css';
import { getProjection } from './utils/projection';
import { findItemInTree, flattenTree, getChildCount, getInitialCollapsedState, isDescendantActive } from './utils/tree';
import { useTreeState } from './hooks/useTreeState';
import { useDndHandlers } from './hooks/useDndHandlers';

// Components
import { EditModal } from './components/EditModal';
import { SortableTreeItem } from './components/SortableTreeItem';
import { TreeItem } from './components/TreeItem';

const INDENTATION_WIDTH = 30;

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
  basePath
}) {

  const location = useLocation();

  const initialCollapsedState = useMemo(() => getInitialCollapsedState(items), [items]);
  const {
    editingItem, collapsedState,
    handleCollapse,
    handleEdit, handleCloseModal, handleSaveEdit,
  } = useTreeState(onEditItem, initialCollapsedState);

  const {
    activeId, overId, offsetLeft,
    handleDragStart, handleDragMove, handleDragOver, resetState,
  } = useDndHandlers();

  const flattenedItems = useMemo(() => {
    if (isSidebarClosed) {
      return items.map((item, index) => ({ ...item, parentId: null, depth: 0, index }));
    }
    return flattenTree(items, collapsedState);
  }, [items, collapsedState, isSidebarClosed]);

  const projected = useMemo(
    () => getProjection(flattenedItems, activeId, overId, offsetLeft, INDENTATION_WIDTH),
    [flattenedItems, activeId, overId, offsetLeft]
  );

  const handleDragEnd = ({ active, over }) => {
    resetState();
    if (projected && over && over.id && active.id !== over.id) {
      onStructureChange({
        activeId: active.id,
        overId: over.id,
        depth: projected.depth,
        parentId: projected.parentId,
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
              const decodedPathname = decodeURIComponent(location.pathname);
              
              // Проверка активности ссылки
              const isActive = decodedPathname === item.link;
              
              const originalItem = findItemInTree(items, item.id);
              const hasActiveDescendant = originalItem ? isDescendantActive(originalItem, decodedPathname) : false;

              // Подсветка, если мы в редакторе этой страницы
              const isEditingActive = item.link && item.link.includes('/page/') && decodedPathname.includes('/editor/') && 
                decodedPathname.split('/').pop() === item.link.split('/').pop();

              return (
                <SortableTreeItem
                  key={item.id} id={item.id} item={item}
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
                />
              )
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
                  />
                ) : null}
              </DragOverlay>,
              document.body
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