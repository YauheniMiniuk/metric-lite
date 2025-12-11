'use client';

import { useState } from 'react';
import { Plus, ArrowLeft } from 'lucide-react';
import { Modal } from '@/shared/ui/Modal/Modal';
import { Button } from '@/shared/ui/Button/Button';
import styles from './EditModal.module.css';
import type { TreeNode, TreeNodeType } from '../types';

type PageOption = { id: string; title: string; slug: string };

type Props = {
  item: TreeNode;
  onSave: (item: TreeNode) => void;
  onClose: () => void;
  pages?: PageOption[];
  onCreatePage?: (title: string) => Promise<{ title: string; slug: string } | null | undefined>;
  basePath?: string;
};

const buildPageLink = (basePath: string | undefined, slug: string) => {
  const normalizedBase = basePath ? basePath.replace(/\/+$/, '') : '';
  const joined = `${normalizedBase}/${slug}`.replace(/\/+/g, '/');
  return joined.startsWith('/') ? joined : `/${joined}`;
};

export const EditModal = ({
  item,
  onSave,
  onClose,
  pages = [],
  onCreatePage,
  basePath,
}: Props) => {
  const [value, setValue] = useState(item.value);
  const [icon, setIcon] = useState(item.icon || '');
  const [type, setType] = useState<TreeNodeType>(item.type || 'link');

  const cleanSlug = item.originalSlug ?? '';
  const isExistingPage = pages.some((p) => p.slug === cleanSlug);
  const [linkMode, setLinkMode] = useState<'page' | 'custom'>(isExistingPage ? 'page' : 'custom');
  const initialCustomLink = !isExistingPage && typeof item.link === 'string' ? item.link : '';
  const [link, setLink] = useState(cleanSlug || initialCustomLink);

  const [isCreatingPage, setIsCreatingPage] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [isCreatingLoading, setIsCreatingLoading] = useState(false);

  const isSeparator = type === 'separator';

  const handleSave = () => {
    const isPageLink = type === 'link' && linkMode === 'page' && link;
    const finalLink =
      type !== 'link'
        ? null
        : isPageLink
          ? buildPageLink(basePath, link)
          : link || null;

    onSave({
      ...item,
      value,
      icon,
      type,
      link: finalLink,
      slug: isPageLink ? link : item.slug ?? null,
      originalSlug: isPageLink ? link : null,
    });
  };

  const handlePageSelect = (slug: string) => {
    setLink(slug);
    if (value === 'Новый элемент' || value === '') {
      const page = pages.find((p) => p.slug === slug);
      if (page) setValue(page.title);
    }
  };

  const handleCreatePageClick = async () => {
    if (!newPageTitle || !onCreatePage) return;
    setIsCreatingLoading(true);
    try {
      const newPage = await onCreatePage(newPageTitle);
      if (newPage) {
        setLink(newPage.slug);
        setValue(newPage.title);
        setIsCreatingPage(false);
        setLinkMode('page');
      }
    } finally {
      setIsCreatingLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Редактировать пункт">
      <div className={styles.form}>
        <div className={styles.fieldRow}>
          <label className={styles.label}>Тип элемента</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as TreeNodeType)}
            className={styles.select}
          >
            <option value="link">Ссылка / Страница</option>
            <option value="group">Группа (Папка)</option>
            <option value="separator">Разделитель</option>
          </select>
        </div>

        <div className={styles.fieldRow}>
          <label className={styles.label}>Название в меню</label>
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={isSeparator}
            className={styles.input}
            autoFocus
          />
        </div>

        {type === 'link' && (
          <div className={styles.linkSection}>
            <div className={styles.tabs}>
              <button
                onClick={() => setLinkMode('page')}
                className={`${styles.tabBtn} ${linkMode === 'page' ? styles.activeTab : ''}`}
              >
                Выбрать страницу
              </button>
              <button
                onClick={() => setLinkMode('custom')}
                className={`${styles.tabBtn} ${linkMode === 'custom' ? styles.activeTab : ''}`}
              >
                Внешняя ссылка
              </button>
            </div>

            {linkMode === 'page' ? (
              <div className={styles.pageSelectorArea}>
                {!isCreatingPage ? (
                  <div className={styles.inlineRow}>
                    <select
                      value={link}
                      onChange={(e) => handlePageSelect(e.target.value)}
                      className={styles.select}
                    >
                      <option value="">-- Выберите страницу --</option>
                      {pages.map((p) => (
                        <option key={p.id} value={p.slug}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => setIsCreatingPage(true)}
                      title="Создать новую страницу"
                      className={styles.iconBtn}
                      type="button"
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                ) : (
                  <div className={styles.createPageArea}>
                    <label className={styles.labelMuted}>Создание новой страницы:</label>
                    <div className={styles.inlineRow}>
                      <input
                        type="text"
                        value={newPageTitle}
                        onChange={(e) => setNewPageTitle(e.target.value)}
                        className={styles.input}
                        placeholder="Заголовок страницы"
                        autoFocus
                      />
                      <Button
                        onClick={handleCreatePageClick}
                        disabled={isCreatingLoading}
                        type="button"
                      >
                        OK
                      </Button>
                      <button
                        onClick={() => setIsCreatingPage(false)}
                        className={styles.iconBtn}
                        aria-label="Отмена"
                        type="button"
                      >
                        <ArrowLeft size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className={styles.customLinkArea}>
                <input
                  type="text"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className={styles.input}
                  placeholder="https://google.com или /my-path"
                />
              </div>
            )}
          </div>
        )}

        <div className={styles.fieldRow}>
          <label className={styles.label}>SVG Иконка (код)</label>
          <textarea
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            rows={2}
            className={styles.textarea}
            placeholder="<svg viewBox='0 0 24 24'>...</svg>"
          />
        </div>

        <div className={styles.actions}>
          <Button variant="outline" onClick={onClose} type="button">
            Отмена
          </Button>
          <Button onClick={handleSave} type="button">
            Сохранить
          </Button>
        </div>
      </div>
    </Modal>
  );
};

