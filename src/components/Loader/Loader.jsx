import styles from './Loader.module.scss';

const Loader = ({ size = 'md', label, stacked }) => {
  return (
    <div
      className={`${styles.wrap} ${stacked ? styles.wrapStacked : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className={`${styles.spinner} ${styles[size]}`} aria-hidden="true" />
      {label && <span className={styles.label}>{label}</span>}
      <span className="visually-hidden">Загрузка…</span>
    </div>
  );
};

export default Loader;
