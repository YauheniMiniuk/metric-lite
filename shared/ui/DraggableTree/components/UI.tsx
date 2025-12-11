'use client';

import styles from '../DraggableTree.module.css';

type CollapseButtonProps = {
  collapsed: boolean;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

export const CollapseButton = ({ collapsed, onClick }: CollapseButtonProps) => (
  <button
    onClick={onClick}
    className={`${styles.collapseButton} ${collapsed ? '' : styles.expanded}`}
    aria-label={collapsed ? 'Развернуть' : 'Свернуть'}
  >
    <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 0 24 24" width="20px" fill="currentColor">
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z" />
    </svg>
  </button>
);

type DragHandleProps = React.HTMLAttributes<HTMLDivElement>;

export const DragHandle = (props: DragHandleProps) => (
  <div className={styles.dragHandle} {...props}>
    <svg viewBox="0 0 20 20" width="14">
      <path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z"></path>
    </svg>
  </div>
);



