import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Plus, X, ArrowLeft } from 'lucide-react';
import styles from './EditModal.module.css';

export const EditModal = ({ item, onSave, onClose, pages = [], onCreatePage }) => {
  const [value, setValue] = useState(item.value);
  const [icon, setIcon] = useState(item.icon || '');
  const [type, setType] = useState(item.type || 'link');

  // Определяем начальное состояние ссылки. 
  // item.originalSlug - это то, что пришло с бэка как slug (например "my-page-1").
  // item.link - это полный путь (например "/workspace/5/page/my-page-1").
  const cleanSlug = item.originalSlug !== undefined ? item.originalSlug : '';
  
  // Проверяем, существует ли этот слаг в списке страниц
  const isExistingPage = pages.some(p => p.slug === cleanSlug);
  
  const [linkMode, setLinkMode] = useState(isExistingPage ? 'page' : 'custom');
  const [link, setLink] = useState(cleanSlug || (item.link && item.link.startsWith('http') ? item.link : ''));

  // State для создания новой страницы
  const [isCreatingPage, setIsCreatingPage] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [isCreatingLoading, setIsCreatingLoading] = useState(false);

  const handleSave = () => {
    // Если "Папка" или "Разделитель", ссылку не отправляем
    const finalLink = type === 'link' ? link : null;
    
    onSave({
      ...item,
      value: value,
      icon: icon,
      type: type,
      link: finalLink // Передаем именно слаг или URL, Sidebar.jsx сам разберется с handleEditItem
    });
  };

  const handlePageSelect = (slug) => {
    setLink(slug);
    // Если название пункта меню еще дефолтное, меняем на название страницы
    if (value === 'Новый элемент' || value === '') {
      const page = pages.find(p => p.slug === slug);
      if (page) setValue(page.title);
    }
  };

  const handleCreatePageClick = async () => {
    if (!newPageTitle) return;
    setIsCreatingLoading(true);
    try {
      // Вызываем функцию создания
      const newPage = await onCreatePage(newPageTitle);
      if (newPage) {
        setLink(newPage.slug);
        setValue(newPage.title); // Авто-заполнение названия пункта
        setIsCreatingPage(false);
        setLinkMode('page'); // Переключаем режим
      }
    } catch (e) {
      // Ошибка уже обработана в Sidebar.jsx, но можно добавить локальную индикацию
    } finally {
      setIsCreatingLoading(false);
    }
  };

  return createPortal(
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h3>Редактировать пункт</h3>
          <button onClick={onClose} className={styles.closeBtn}><X size={20}/></button>
        </div>

        <div className={styles.modalForm}>
          <div className={styles.formGroup}>
            <label>Тип элемента</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className={styles.select}>
              <option value="link">Ссылка / Страница</option>
              <option value="group">Группа (Папка)</option>
              <option value="separator">Разделитель</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Название в меню</label>
            <input 
                type="text" 
                value={value} 
                onChange={(e) => setValue(e.target.value)} 
                disabled={type === 'separator'} 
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
                          <div style={{display:'flex', gap:8, alignItems: 'center'}}>
                              <select 
                                value={link} 
                                onChange={(e) => handlePageSelect(e.target.value)}
                                className={styles.select}
                                style={{flex:1}}
                              >
                                <option value="">-- Выберите страницу --</option>
                                {pages.map(p => (
                                    <option key={p.id} value={p.slug}>{p.title}</option>
                                ))}
                              </select>
                              <button 
                                onClick={() => setIsCreatingPage(true)}
                                title="Создать новую страницу"
                                className={styles.plusBtn}
                              >
                                <Plus size={18} />
                              </button>
                          </div>
                      ) : (
                          <div className={styles.createPageArea}>
                              <label style={{fontSize:'0.8rem', color:'var(--accent-color)'}}>Создание новой страницы:</label>
                              <div style={{display:'flex', gap:8}}>
                                  <input 
                                    type="text" 
                                    value={newPageTitle} 
                                    onChange={e => setNewPageTitle(e.target.value)}
                                    className={styles.input}
                                    placeholder="Заголовок страницы"
                                    autoFocus
                                  />
                                  <button onClick={handleCreatePageClick} className={styles.confirmBtn} disabled={isCreatingLoading}>
                                      OK
                                  </button>
                                  <button onClick={() => setIsCreatingPage(false)} className={styles.cancelBtn}>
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

          <div className={styles.formGroup}>
             <label>SVG Иконка (код)</label>
             <textarea 
                value={icon} 
                onChange={(e) => setIcon(e.target.value)} 
                rows="2" 
                className={styles.textarea} 
                placeholder='<svg viewBox="0 0 24 24">...</svg>' 
             />
          </div>
        </div>

        <div className={styles.modalActions}>
          <button onClick={onClose} className={styles.buttonSecondary}>Отмена</button>
          <button onClick={handleSave} className={styles.buttonPrimary}>Сохранить</button>
        </div>
      </div>
    </div>,
    document.body
  );
};