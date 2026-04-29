import styles from './DocumentCard.module.scss';

const DocumentCard = ({ doc }) => {
  const issued = doc.issueDate
    ? new Date(doc.issueDate).toLocaleDateString('ru-RU')
    : '';

  return (
    <article className={styles.card}>
      <header className={styles.meta}>
        <span className={styles.date}>{issued}</span>
        {doc.url ? (
          <a
            href={doc.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.sourceLink}
          >
            {doc.sourceName}
          </a>
        ) : (
          <span className={styles.sourceMuted}>{doc.sourceName}</span>
        )}
      </header>

      <h3 className={styles.title}>{doc.title}</h3>

      {doc.badgeLabel && (
        <span className={styles.badge}>{doc.badgeLabel}</span>
      )}

      {doc.imageUrl && (
        <div className={styles.imageWrap}>
          <img src={doc.imageUrl} alt="" className={styles.image} loading="lazy" />
        </div>
      )}

      {doc.snippet && <p className={styles.snippet}>{doc.snippet}</p>}

      <footer className={styles.footer}>
        {doc.url ? (
          <a
            href={doc.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.readBtn}
          >
            Читать в источнике
          </a>
        ) : (
          <span className={styles.readMuted}>Ссылка недоступна</span>
        )}
        {typeof doc.wordCount === 'number' && (
          <span className={styles.words}>
            {doc.wordCount.toLocaleString('ru-RU')} слов
          </span>
        )}
      </footer>
    </article>
  );
};

export default DocumentCard;
