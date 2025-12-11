'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import * as Popover from '@radix-ui/react-popover';
import styles from '../DraggableTree.module.css';
import type { TreeNode } from '../types';

const BackArrowIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
  </svg>
);

const ForwardArrowIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
  </svg>
);

type Props = {
  initialItem: TreeNode;
  currentPathname: string;
  onSelect?: (item: TreeNode) => void;
};

export const NestedPopoverContent = ({ initialItem, currentPathname, onSelect }: Props) => {
  const [navigationStack, setNavigationStack] = useState<TreeNode[]>([initialItem]);
  const currentItem = navigationStack[navigationStack.length - 1];

  const handleNavigateForward = (childItem: TreeNode) => {
    setNavigationStack((prev) => [...prev, childItem]);
  };

  const handleNavigateBack = () => {
    setNavigationStack((prev) => prev.slice(0, -1));
  };

  return (
    <div className={styles.popoverNestedMenu}>
      {navigationStack.length > 1 && (
        <button onClick={handleNavigateBack} className={styles.popoverBackButton}>
          <BackArrowIcon />
          <span>{navigationStack[navigationStack.length - 2].value}</span>
        </button>
      )}

      <div className={styles.popoverHeader}>{currentItem.value}</div>

      <ul className={styles.popoverList}>
        {currentItem.children?.map((child) => {
          const isChildActive = currentPathname === (child.link ?? '');

          return (
            <li key={child.id}>
              <div
                className={`${styles.popoverLink} ${
                  isChildActive ? styles.popoverLinkActive : ''
                }`}
              >
                <Popover.Close asChild>
                  <Link
                    href={child.link || '#'}
                    className={styles.popoverLinkContent}
                    onClick={() => onSelect?.(child)}
                  >
                    {child.icon && (
                      <span
                        className={styles.itemIcon}
                        dangerouslySetInnerHTML={{ __html: child.icon }}
                      />
                    )}
                    <span className={styles.itemValue}>{child.value}</span>
                  </Link>
                </Popover.Close>

                {child.children && child.children.length > 0 && (
                  <button
                    className={styles.popoverNavButton}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleNavigateForward(child);
                    }}
                  >
                    <ForwardArrowIcon />
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};



