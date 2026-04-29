const stripMarkup = (html) => {
  if (!html || typeof html !== 'string') return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const extractFirstImgSrc = (markup) => {
  if (!markup || typeof markup !== 'string') return null;
  const m = markup.match(/src\s*=\s*"([^"]+)"/i);
  return m?.[1] ?? null;
};

export const unwrapScanDoc = (item) => {
  if (!item) return null;
  if (item.ok) return item.ok;
  if (item.fail) return null;
  if (item.id || item.issueDate) return item;
  return null;
};

export const normalizeScanDocument = (item) => {
  const doc = unwrapScanDoc(item);
  if (!doc) return null;

  const titleText = doc.title?.text?.trim() || 'Без заголовка';
  const rawContent = doc.content?.markup || '';
  const plain = stripMarkup(rawContent);
  const snippet =
    plain.length > 480 ? `${plain.slice(0, 480)}…` : plain;
  const imageUrl = extractFirstImgSrc(rawContent);

  const attrs = doc.attributes || {};
  const badgeLabel = attrs.isTechNews
    ? 'Технические новости'
    : attrs.isAnnouncement
      ? 'Анонсы и события'
      : attrs.isDigest
        ? 'Дайджесты'
        : null;

  return {
    id: doc.id,
    issueDate: doc.issueDate,
    url: doc.url,
    sourceName: doc.source?.name?.trim() || 'Источник',
    title: titleText,
    snippet: snippet.length > 0 ? `${snippet}…` : '',
    imageUrl,
    badgeLabel,
    wordCount: typeof attrs.wordCount === 'number' ? attrs.wordCount : null,
    raw: doc,
  };
};
