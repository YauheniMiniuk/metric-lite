import styles from './StatsGrid.module.css';

const stats = [
  { label: 'Просмотры', value: '124,500', diff: '+12%', color: 'blue' },
  { label: 'Новые юзеры', value: '1,230', diff: '+5%', color: 'green' },
  { label: 'Продажи', value: '$12,340', diff: '-2%', color: 'red' },
  { label: 'Активность', value: '85%', diff: '+1%', color: 'orange' },
];

export const StatsGrid = () => {
  return (
    <div className={styles.grid}>
      {stats.map((stat) => (
        <div key={stat.label} className={styles.card}>
          <div className={styles.label}>{stat.label}</div>
          <div className={styles.value}>{stat.value}</div>
          <div className={`${styles.diff} ${styles[stat.color]}`}>
            {stat.diff} за этот месяц
          </div>
        </div>
      ))}
    </div>
  );
};