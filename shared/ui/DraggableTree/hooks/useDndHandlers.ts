'use client';

import { useCallback, useState } from 'react';
import type { DragMoveEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core';

export const useDndHandlers = () => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [offsetLeft, setOffsetLeft] = useState(0);

  const handleDragStart = useCallback(({ active }: DragStartEvent) => {
    setActiveId(String(active.id));
    setOverId(String(active.id));
    document.body.style.setProperty('cursor', 'grabbing');
  }, []);

  const handleDragMove = useCallback(({ delta }: DragMoveEvent) => {
    setOffsetLeft(delta.x);
  }, []);

  const handleDragOver = useCallback(({ over }: DragOverEvent) => {
    setOverId(over ? String(over.id) : null);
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

