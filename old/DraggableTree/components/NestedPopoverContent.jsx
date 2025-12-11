// src/DraggableTree/components/NestedPopoverContent.js
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import * as Popover from '@radix-ui/react-popover';
import styles from '../DraggableTree.module.css';

// Иконки можно вынести или импортировать
const BackArrowIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>;
const ForwardArrowIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>;

export const NestedPopoverContent = ({ initialItem, currentPathname }) => {
    const [navigationStack, setNavigationStack] = useState([initialItem]);
    const currentItem = navigationStack[navigationStack.length - 1];

    const handleNavigateForward = (childItem) => {
        setNavigationStack(prev => [...prev, childItem]);
    };

    const handleNavigateBack = () => {
        setNavigationStack(prev => prev.slice(0, -1));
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
                {currentItem.children?.map(child => {
                  const isChildActive = currentPathname === child.link;
                  
                  return (
                    <li key={child.id}>
                        {/* Теперь это единый контейнер.
                          Весь блок подсвечивается при наведении или если он активен.
                        */}
                        <div className={`${styles.popoverLink} ${isChildActive ? styles.popoverLinkActive : ''}`}>
                            
                            {/* 1. Основная часть - это ссылка, которая закрывает поповер */}
                            <Popover.Close asChild>
                                <Link to={child.link || '#'} className={styles.popoverLinkContent}>
                                    {child.icon && <span className={styles.itemIcon} dangerouslySetInnerHTML={{ __html: child.icon }} />}
                                    <span className={styles.itemValue}>{child.value}</span>
                                </Link>
                            </Popover.Close>
                            
                            {/* 2. Если есть дочерние элементы, показываем отдельную кнопку навигации */}
                            {child.children && child.children.length > 0 && (
                                <button 
                                    className={styles.popoverNavButton}
                                    onClick={(e) => {
                                        e.preventDefault(); // Обязательно, чтобы не сработали другие действия
                                        e.stopPropagation();
                                        handleNavigateForward(child);
                                    }}
                                >
                                    <ForwardArrowIcon />
                                </button>
                            )}
                        </div>
                    </li>
                  )
                })}
            </ul>
        </div>
    );
};