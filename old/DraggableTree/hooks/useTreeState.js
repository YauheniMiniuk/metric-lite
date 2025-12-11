import { useState, useCallback } from 'react';

export const useTreeState = (onEditItem, initialCollapsedState) => {
    const [editingItem, setEditingItem] = useState(null);
    const [collapsedState, setCollapsedState] = useState(initialCollapsedState || {});

    const handleCollapse = useCallback((id) => {
        setCollapsedState(prev => ({ ...prev, [id]: !prev[id] }));
    }, []);

    const handleEdit = useCallback((item) => {
        setEditingItem(item);
    }, []);

    const handleCloseModal = () => {
        setEditingItem(null);
    };

    const handleSaveEdit = (updatedItem) => {
        onEditItem(updatedItem);
        setEditingItem(null);
    };

    return {
        editingItem,
        collapsedState,
        handleCollapse,
        handleEdit,
        handleCloseModal,
        handleSaveEdit,
    };
};