import React, { useState, useEffect, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import DraggableTree from '../DraggableTree';
import * as sidebarApi from '../../services/sidebarApi';
import { arrayMove } from '@dnd-kit/sortable';
import { Check, PanelLeftClose, PanelLeftOpen, PencilLine } from 'lucide-react';
import styles from './Sidebar.module.css';
import IconButton from '../UI/IconButton/IconButton';
import { useParams, useNavigate } from 'react-router-dom';
import { pagesApi } from '../../services/pageApi';
import { useDashboardContext } from '../../contexts/DashboardContext';

// --- Утилиты ---
function buildTreeFromFlatData(items) {
    if (!Array.isArray(items)) return [];
    const map = {};
    const roots = [];
    items.forEach(item => {
        map[item.id] = { ...item, children: [] };
    });
    items.forEach(item => {
        if (item.parentId && map[item.parentId]) {
            map[item.parentId].children.push(map[item.id]);
        } else {
            roots.push(map[item.id]);
        }
    });
    return roots;
}

function flattenTreeWithSortIndex(items, parentId = null) {
    let flatList = [];
    items.forEach((item, index) => {
        const { children, ...rest } = item;
        flatList.push({ ...rest, parentId: parentId, sortIndex: index });
        if (children && children.length) {
            flatList = flatList.concat(flattenTreeWithSortIndex(children, item.id));
        }
    });
    return flatList;
}

const Sidebar = ({ sidebarTitle, isOpen, toggleSidebar, basePath }) => {
    // Достаем isRootMode из контекста. Он true, если мы на главной странице.
    const { dashboardId, isRootMode } = useDashboardContext();
    const navigate = useNavigate();

    const [items, setItems] = useState([]);
    const [pages, setPages] = useState([]); // Доступные страницы для выбора
    const [isEditable, setIsEditable] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    
    // State для заголовка (название дашборда)
    const [title, setTitle] = useState(sidebarTitle || 'Меню'); 
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const titleInputRef = useRef(null);

    // --- Загрузка данных ---
    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            // 1. Грузим элементы меню
            const flatItems = await sidebarApi.getElements(dashboardId);

            // 2. Маппинг данных (превращаем slug в полноценные ссылки)
            const mappedItems = flatItems.map(item => {
                const isExternal = item.slug && item.slug.startsWith('http');
                let calculatedLink = item.slug || '#';

                if (item.type === 'link' && !isExternal) {
                    // ЛОГИКА ГЕНЕРАЦИИ ССЫЛКИ:
                    if (isRootMode) {
                        // Если мы на главной (Root), ссылки должны быть короткими, без префикса воркспейса
                        calculatedLink = `/page/${item.slug}`;
                    } else if (dashboardId) {
                        // Если мы внутри конкретного воркспейса
                        calculatedLink = `/workspace/${dashboardId}/page/${item.slug}`;
                    } else {
                        // Fallback для глобального режима
                        calculatedLink = `/page/${item.slug}`;
                    }
                }

                return {
                    ...item,
                    value: item.title,
                    link: calculatedLink, 
                    originalSlug: item.slug, // Сохраняем чистый слаг для редактора
                };
            });

            const tree = buildTreeFromFlatData(mappedItems);
            setItems(tree);

            // 3. Грузим список страниц для селектора в модалке
            const allPages = await pagesApi.getAll(dashboardId ? { dashboard_id: dashboardId } : {});
            setPages(Array.isArray(allPages) ? allPages : []);

        } catch (error) {
            console.error("Sidebar load error:", error);
        } finally {
            setIsLoading(false);
        }
    }, [dashboardId, isRootMode]); // Добавили isRootMode в зависимости

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // --- DnD Handler ---
    const handleStructureChange = async ({ activeId, overId, depth, parentId }) => {
        const flatItems = flattenTreeWithSortIndex(items);
        const activeIndex = flatItems.findIndex(({ id }) => id === activeId);
        const overIndex = flatItems.findIndex(({ id }) => id === overId);

        if (activeIndex === -1 || overIndex === -1) return;

        let newFlatItems = arrayMove(flatItems, activeIndex, overIndex);
        const movedItem = newFlatItems.find(item => item.id === activeId);
        if (movedItem) {
            movedItem.parentId = parentId;
        }

        const newTree = buildTreeFromFlatData(newFlatItems);
        setItems(newTree); // Оптимистичное обновление UI

        // Отправка на бэк
        const finalFlatList = flattenTreeWithSortIndex(newTree);
        await sidebarApi.updateStructure(finalFlatList);
    };

    // --- CRUD Handlers ---
    const handleAddItem = async () => {
        const newItemData = { 
            title: 'Новый элемент', 
            type: 'link', 
            slug: '', 
            icon: '', 
            parentId: null 
        };
        await sidebarApi.createElement(newItemData, null, dashboardId);
        await fetchData();
    };

    const handleEditItem = async (itemToSave) => {
        const { value, link, originalSlug, ...rest } = itemToSave;
        
        // Берем slug из поля link (которое в EditModal мы устанавливаем равным слагу)
        const slugToSave = itemToSave.link; 

        const itemForApi = { 
            ...rest, 
            title: value, 
            slug: slugToSave 
        };
        
        await sidebarApi.updateElement(itemToSave.id, itemForApi);
        await fetchData();
    };

    const handleRemoveItem = async (id) => {
        if (window.confirm('Удалить этот пункт меню?')) {
            await sidebarApi.deleteElement(id);
            await fetchData();
        }
    };

    // --- Создание новой страницы из модалки ---
    const handleCreatePage = async (pageTitle) => {
        if (!pageTitle) return null;
        try {
            const slug = pageTitle.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '') + '-' + Date.now().toString().slice(-4);
            
            const payload = {
                title: pageTitle,
                slug: slug,
                content: [],
                version_title: 'Initial Draft',
                dashboard_id: dashboardId || null,
                team_id: null
            };

            await pagesApi.create(payload);

            const updatedPages = await pagesApi.getAll(dashboardId ? { dashboard_id: dashboardId } : {});
            setPages(updatedPages);

            return { title: pageTitle, slug: slug };
        } catch (e) {
            console.error(e);
            alert("Ошибка при создании страницы: " + (e.response?.data?.message || e.message));
            throw e;
        }
    };

    // --- Title Handlers ---
    const handleTitleEdit = () => setIsEditingTitle(true);
    const handleTitleChange = (e) => setTitle(e.target.value);
    const handleTitleSave = () => setIsEditingTitle(false);
    const handleTitleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === 'Escape') handleTitleSave();
    };

    useEffect(() => {
        if (isEditingTitle) {
            titleInputRef.current?.focus();
            titleInputRef.current?.select();
        }
    }, [isEditingTitle]);

    // Вычисляем basePath для передачи в дерево (если оно использует его для чего-то внутреннего)
    const effectiveBasePath = basePath || (isRootMode ? '' : (dashboardId ? `/workspace/${dashboardId}` : ''));

    return (
        <aside className={`${styles.sidebar} ${isOpen ? styles.open : styles.closed}`}>
            <div className={styles.sidebarHeader}>
                {isOpen &&
                    <IconButton
                        onClick={() => setIsEditable(prev => !prev)}
                        tooltip={isEditable ? "Завершить редактирование" : "Редактировать меню"}
                    >
                        {isEditable ? <Check size={18} /> : <PencilLine size={18} />}
                    </IconButton>}

                {isOpen ? (
                    <div className={styles.titleContainer}>
                        {isEditingTitle ? (
                            <input
                                ref={titleInputRef}
                                type="text"
                                value={title}
                                onChange={handleTitleChange}
                                onBlur={handleTitleSave}
                                onKeyDown={handleTitleKeyDown}
                                className={styles.titleInput}
                            />
                        ) : (
                            <>
                                <span className={styles.sidebarLogo}>{title}</span>
                            </>
                        )}
                    </div>
                ) : (
                    <IconButton onClick={toggleSidebar}>
                        <PanelLeftOpen size={20} />
                    </IconButton>
                )}

                {isOpen && (
                    !isEditable ? (
                        <IconButton onClick={toggleSidebar}>
                            <PanelLeftClose size={20} />
                        </IconButton>
                    ) : (
                        <div className={styles.headerSpacer} />
                    )
                )}
            </div>

            <div className={styles.sidebarContent}>
                {isLoading ? (
                    <div style={{padding: 20, color: 'var(--text-muted)'}}>Загрузка...</div>
                ) : (
                    <DraggableTree
                        items={items}
                        isEditable={isEditable}
                        isSidebarClosed={!isOpen}
                        onStructureChange={handleStructureChange}
                        onAddItem={handleAddItem}
                        onEditItem={handleEditItem}
                        onRemoveItem={handleRemoveItem}
                        pages={pages}
                        onCreatePage={handleCreatePage}
                        basePath={effectiveBasePath}
                    />
                )}
            </div>
        </aside>
    );
};

export default Sidebar;