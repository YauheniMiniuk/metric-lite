'use client';

import React, { forwardRef, useCallback, useRef } from 'react';
import Link from 'next/link';
import styles from '../DraggableTree.module.css';
import { CollapseButton, DragHandle } from './UI';
import * as Popover from '@radix-ui/react-popover';
import { NestedPopoverContent } from './NestedPopoverContent';
import { ChevronRight } from 'lucide-react';
import type { FlattenedTreeNode, TreeNode } from '../types';

type Props = {
  item: FlattenedTreeNode;
  childCount: number;
  clone?: boolean;
  depth: number;
  ghost?: boolean;
  handleProps?: React.HTMLAttributes<HTMLDivElement>;
  indentationWidth: number;
  collapsed: boolean;
  onCollapse: (id: string) => void;
  onRemove: (id: string) => void;
  onEdit: (item: TreeNode) => void;
  wrapperRef?: (element: HTMLLIElement | null) => void;
  style?: React.CSSProperties;
  isEditable: boolean;
  isSidebarClosed: boolean;
  isActive: boolean;
  isEditingActive: boolean;
  currentPathname: string;
  hasActiveDescendant: boolean;
  onSelect?: (item: TreeNode) => void;
};

export const TreeItem = React.memo(
  forwardRef<HTMLDivElement, Props>((props, ref) => {
  const {
    item,
    childCount,
    depth,
    ghost,
    handleProps,
    indentationWidth,
    collapsed,
    onCollapse,
    onRemove,
    onEdit,
    wrapperRef,
    style,
    isEditable,
    isSidebarClosed,
    isActive,
    isEditingActive,
    currentPathname,
    hasActiveDescendant,
    onSelect,
  } = props;

    const itemWrapperRef = useRef<HTMLLIElement | null>(null);

    const handleActionClick = (e: React.MouseEvent, action: () => void) => {
      e.stopPropagation();
      e.preventDefault();
      action();
    };

    const handleRemoveClick = useCallback(() => onRemove(item.id), [item.id, onRemove]);
    const handleCollapseClick = useCallback(() => onCollapse(item.id), [item.id, onCollapse]);
    const handleEditClick = useCallback(() => onEdit(item), [item, onEdit]);

    const wrapperClassNames = [
      styles.treeItemWrapper,
      !isEditable && styles.readonly,
      isActive && styles.active,
      hasActiveDescendant && !isActive && styles.hasActiveDescendant,
      isSidebarClosed && styles.sidebarClosed,
      isSidebarClosed && childCount > 0 && styles.popoverParent,
      isEditingActive && styles.editingActive,
      ghost && styles.ghost,
    ]
      .filter(Boolean)
      .join(' ');

    if (item.type === 'separator') {
      return (
        <li
          ref={(node) => {
            itemWrapperRef.current = node;
            if (wrapperRef) wrapperRef(node);
          }}
          className={wrapperClassNames}
          style={{ ...style, paddingLeft: indentationWidth * depth }}
        >
          <div className={`${styles.treeItemContent} ${styles.separatorItem}`} ref={ref}>
            {isEditable && <DragHandle {...handleProps} />}
            <div className={styles.separatorLine} />
            {isEditable && (
              <div className={styles.itemActions}>
                <button
                  onClick={(e) => handleActionClick(e, handleEditClick)}
                  className={styles.actionButton}
                >
                  ✏️
                </button>
                <button
                  onClick={(e) => handleActionClick(e, handleRemoveClick)}
                  className={`${styles.actionButton} ${styles.removeButton}`}
                >
                  ×
                </button>
              </div>
            )}
          </div>
        </li>
      );
    }

    const itemContent = (
      <div className={styles.treeItemContent} ref={ref}>
        {isEditable && !isSidebarClosed && <DragHandle {...handleProps} />}
        {item.icon && (
          <span
            className={styles.itemIcon}
            dangerouslySetInnerHTML={{ __html: item.icon }}
            aria-hidden
          />
        )}
        {!item.icon && <span className={styles.itemIcon}>•</span>}
        <span className={styles.itemValue}>{item.value}</span>
        <div className={styles.actionsContainer}>
          {!isSidebarClosed && childCount > 0 && (
            <CollapseButton
              collapsed={collapsed}
              onClick={(e) => handleActionClick(e, handleCollapseClick)}
            />
          )}
          {isEditable && !isSidebarClosed && (
            <div className={styles.itemActions}>
              <button
                onClick={(e) => handleActionClick(e, handleEditClick)}
                className={styles.actionButton}
              >
                ✏️
              </button>
              <button
                onClick={(e) => handleActionClick(e, handleRemoveClick)}
                className={`${styles.actionButton} ${styles.removeButton}`}
              >
                ×
              </button>
            </div>
          )}
        </div>
      </div>
    );

    const isLink = item.link && item.link !== '#' && !isEditable;
    const Wrapper: React.ElementType = isLink ? Link : 'div';
    const wrapperProps = isLink ? { href: item.link ?? '#' } : {};

    if (isSidebarClosed && childCount > 0) {
      return (
        <Popover.Root>
          <li
            ref={(node) => {
              itemWrapperRef.current = node;
              if (wrapperRef) wrapperRef(node);
            }}
            className={wrapperClassNames}
            style={{ ...style }}
          >
            <Link href={item.link || '#'} className={styles.linkWrapper} onClick={() => onSelect?.(item)}>
              {itemContent}
            </Link>

            <Popover.Trigger asChild>
              <button
                className={styles.popoverTriggerButton}
                onClick={(e) => e.stopPropagation()}
                aria-label="Показать вложенные"
              >
                <ChevronRight size={16} />
              </button>
            </Popover.Trigger>
          </li>

          <Popover.Portal>
            <Popover.Content
              className={styles.popoverMenu}
              side="right"
              align="start"
              sideOffset={8}
              collisionPadding={10}
            >
              <NestedPopoverContent
                initialItem={item}
                currentPathname={currentPathname}
                onSelect={onSelect}
              />
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      );
    }

    return (
      <li
        ref={(node) => {
          itemWrapperRef.current = node;
          if (wrapperRef) wrapperRef(node);
        }}
        className={wrapperClassNames}
        style={{ ...style, paddingLeft: indentationWidth * depth }}
      >
        <Wrapper
          {...wrapperProps}
          className={styles.linkWrapper}
          onClick={(e: React.MouseEvent) => {
            if (childCount > 0 && (!item.link || item.link === '#')) {
              e.preventDefault();
              onCollapse(item.id);
              return;
            }
            if (!isEditable) {
              onSelect?.(item);
            }
          }}
        >
          {itemContent}
        </Wrapper>
      </li>
    );
  }),
);

