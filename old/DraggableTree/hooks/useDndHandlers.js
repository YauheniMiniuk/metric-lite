// src/DraggableTree/hooks/useDndHandlers.js (или переименуй в useDndState.js)
import { useState, useCallback } from 'react';

export const useDndHandlers = () => {
  const [activeId, setActiveId] = useState(null);
  const [overId, setOverId] = useState(null);
  const [offsetLeft, setOffsetLeft] = useState(0);

  const handleDragStart = useCallback(({ active }) => {
    setActiveId(active.id);
    setOverId(active.id);
    document.body.style.setProperty('cursor', 'grabbing');
  }, []);

  const handleDragMove = useCallback(({ delta }) => {
    setOffsetLeft(delta.x);
  }, []);

  const handleDragOver = useCallback(({ over }) => {
    setOverId(over?.id ?? null);
  }, []);
  
  const resetState = useCallback(() => {
    setOverId(null);
    setActiveId(null);
    setOffsetLeft(0);
    document.body.style.setProperty('cursor', '');
  }, []);

  return {
    activeId,
    overId,
    offsetLeft,
    handleDragStart,
    handleDragMove,
    handleDragOver,
    resetState,
  };
};