/**
 * Преобразует древовидную структуру в плоский массив для рендеринга,
 * учитывая свёрнутые элементы.
 */
export function flattenTree(items, collapsedState = {}) {
    const collapsedItemIds = new Set(
        Object.keys(collapsedState).filter((id) => collapsedState[id])
    );

    function buildVisibleTree(currentItems, parentId = null, depth = 0) {
        if (!Array.isArray(currentItems)) return [];

        const result = [];
        currentItems.forEach((item, index) => {
            const newItem = { ...item, parentId, depth, index };
            result.push(newItem);

            if (item.children?.length && !collapsedItemIds.has(String(item.id))) {
                result.push(...buildVisibleTree(item.children, item.id, depth + 1));
            }
        });
        return result;
    }

    return buildVisibleTree(items);
}

/**
 * Рекурсивно находит элемент в дереве по ID
 */
function findItemDeep(items, itemId) {
    for (const item of items) {
        if (item.id === itemId) return item;
        if (item.children) {
            const found = findItemDeep(item.children, itemId);
            if (found) return found;
        }
    }
    return null;
}


/**
 * Возвращает количество дочерних элементов для заданного ID.
 */
export function getChildCount(items, itemId) {
    const item = findItemDeep(items, itemId);
    return item?.children?.length ?? 0;
}

// Рекурсивно собирает ID всех элементов с дочерними элементами
export const getInitialCollapsedState = (items) => {
    const collapsed = {};

    const findParents = (nodes) => {
        for (const node of nodes) {
            if (node.children && node.children.length > 0) {
                collapsed[node.id] = true;
                findParents(node.children); // Идем вглубь
            }
        }
    };

    findParents(items);
    return collapsed;
};

export function isDescendantActive(item, pathname) {
    if (item.link === pathname) {
        return true;
    }

    if (Array.isArray(item.children)) {
        // Используем .some для прерывания поиска, как только нашли совпадение
        return item.children.some(child => isDescendantActive(child, pathname));
    }

    return false;
}

export function findItemInTree(items, itemId) {
  for (const item of items) {
    if (item.id === itemId) return item;
    if (item.children) {
      const found = findItemInTree(item.children, itemId);
      if (found) return found;
    }
  }
  return null;
}