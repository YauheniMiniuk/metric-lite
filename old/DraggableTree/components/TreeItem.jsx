import React, { forwardRef, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import styles from '../DraggableTree.module.css';
import { CollapseButton, DragHandle } from './UI';
import * as Popover from '@radix-ui/react-popover';
import { NestedPopoverContent } from './NestedPopoverContent';
import { ChevronRight } from 'lucide-react';

export const TreeItem = React.memo(forwardRef((props, ref) => {
    const {
        item, childCount, clone, depth, ghost, handleProps, indentationWidth, collapsed,
        onCollapse, onRemove, onEdit, wrapperRef, style, isEditable, isSidebarClosed, isActive, isEditingActive, currentPathname, hasActiveDescendant
    } = props;

    const itemWrapperRef = useRef(null);

    const handleActionClick = (e, action) => {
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
        isActive && styles.active, // Класс для прямой активной ссылки
        // Класс для родителя, у которого активен потомок (но не он сам)
        hasActiveDescendant && !isActive && styles.hasActiveDescendant,
        isSidebarClosed && styles.sidebarClosed,
        isSidebarClosed && childCount > 0 && styles.popoverParent
    ].filter(Boolean).join(' ');

    if (item.type === 'separator') {
        return (
            <li ref={wrapperRef} className={wrapperClassNames} style={{ ...style, paddingLeft: indentationWidth * depth }}>
                <div className={`${styles.treeItemContent} ${styles.separatorItem}`} ref={ref}>
                    {isEditable && <DragHandle {...handleProps} />}
                    <div className={styles.separatorLine} />
                    {isEditable && (
                        <div className={styles.itemActions}>
                            <button onClick={(e) => handleActionClick(e, handleEditClick)} className={styles.actionButton}>✏️</button>
                            <button onClick={(e) => handleActionClick(e, handleRemoveClick)} className={`${styles.actionButton} ${styles.removeButton}`}>×</button>
                        </div>
                    )}
                </div>
            </li>
        );
    }

    const itemContent = (
        <div className={styles.treeItemContent} ref={ref}>
            {isEditable && !isSidebarClosed && <DragHandle {...handleProps} />}
            {item.icon && <span className={styles.itemIcon} dangerouslySetInnerHTML={{ __html: item.icon }} />}
            <span className={styles.itemValue}>{item.value}</span>
            <div className={styles.actionsContainer}>
                {!isSidebarClosed && childCount > 0 && <CollapseButton collapsed={collapsed} onClick={(e) => handleActionClick(e, handleCollapseClick)} />}
                {isEditable && !isSidebarClosed && (
                    <div className={styles.itemActions}>
                        <button onClick={(e) => handleActionClick(e, handleEditClick)} className={styles.actionButton}>✏️</button>
                        <button onClick={(e) => handleActionClick(e, handleRemoveClick)} className={`${styles.actionButton} ${styles.removeButton}`}>×</button>
                    </div>
                )}
            </div>
        </div>
    );

    const Wrapper = (item.link && item.link !== '#' && !isEditable) ? Link : 'div';
    const wrapperProps = Wrapper === Link ? { to: item.link } : {};

    if (isSidebarClosed && childCount > 0) {
        const isParentActive = isActive || hasActiveDescendant;

        return (
            <Popover.Root>
                <li ref={wrapperRef} className={wrapperClassNames} style={{ ...style }}>
                    <Link to={item.link || '#'} className={styles.linkWrapper}>
                        {itemContent}
                    </Link>

                    <Popover.Trigger asChild>
                        <button
                            className={styles.popoverTriggerButton}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <ChevronRight size={16} />
                        </button>
                    </Popover.Trigger>
                </li>
                {/* Портал с контентом остается таким же */}
                <Popover.Portal>
                    <Popover.Content
                        className={styles.popoverMenu}
                        side="right"
                        align="start"
                        sideOffset={8}
                        collisionPadding={10} // <-- Сразу добавим решение для второй проблемы
                    >
                        <NestedPopoverContent initialItem={item} currentPathname={currentPathname} />
                    </Popover.Content>
                </Popover.Portal>
            </Popover.Root>
        );
    }

    return (
        <li ref={wrapperRef} className={wrapperClassNames} style={{ ...style, paddingLeft: indentationWidth * depth }}>
            <Wrapper
                {...wrapperProps}
                className={styles.linkWrapper}
                onClick={(e) => {
                    // Старая логика сворачивания для открытого сайдбара
                    if (childCount > 0 && (!item.link || item.link === '#')) {
                        e.preventDefault();
                        onCollapse(item.id);
                    }
                }}
            >
                {itemContent}
            </Wrapper>
        </li>
    );
}));