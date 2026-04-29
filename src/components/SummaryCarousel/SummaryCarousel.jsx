import { useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

import 'swiper/css';

import Loader from '../Loader/Loader';

import styles from './SummaryCarousel.module.scss';

const Chevron = ({ direction = 'left' }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    style={{ transform: direction === 'right' ? 'rotate(180deg)' : undefined }}
  >
    <path
      d="M13 4 L7 10 L13 16"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const formatCount = (n) =>
  typeof n === 'number' ? n.toLocaleString('ru-RU') : '—';

const SummaryCarousel = ({
  columns,
  totalFound,
  histogramLoading,
  emptyHint,
  dateRangeStart,
  dateRangeEnd,
  histogramGranularity = 'month',
}) => {
  const swiperRef = useRef(null);

  const rangeLine =
    dateRangeStart && dateRangeEnd
      ? `${format(new Date(dateRangeStart), 'dd.MM.yyyy', { locale: ru })} — ${format(
          new Date(dateRangeEnd),
          'dd.MM.yyyy',
          { locale: ru },
        )}`
      : null;

  const periodLabel = (value) => {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    if (histogramGranularity === 'day') {
      return format(date, 'dd.MM.yyyy', { locale: ru });
    }
    const raw = format(date, 'LLLL yyyy', { locale: ru });
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  };

  return (
    <section className={styles.section} aria-labelledby="summary-heading">
      <div className={styles.head}>
        <h2 id="summary-heading" className={styles.title}>
          общая сводка
        </h2>
        {rangeLine && (
          <p className={styles.range}>Интервал поиска: {rangeLine}</p>
        )}
        <p className={styles.subtitle}>
          В списке публикаций:{' '}
          <span className={styles.count}>
            {typeof totalFound === 'number'
              ? totalFound.toLocaleString('ru-RU')
              : '—'}
          </span>{' '}
          (лимит из формы поиска)
        </p>
        <p className={styles.hint}>
          Столбцы «Всего» и «Риски» считаются по всем совпадениям в базе за выбранный период
          разбиения (день или месяц), без ограничения списка ниже.
        </p>
      </div>

      <div className={styles.carouselRow}>
        <button
          type="button"
          className={`${styles.arrow} ${styles.arrowPrev}`}
          aria-label="Предыдущие периоды"
          onClick={() => swiperRef.current?.slidePrev()}
        >
          <Chevron direction="left" />
        </button>

        <div className={styles.frame}>
          <div className={styles.labels}>
            <div className={styles.labelsCell}>Период</div>
            <div className={styles.labelsCell}>Всего</div>
            <div className={styles.labelsCell}>Риски</div>
          </div>

          <div className={styles.dataPane}>
            {histogramLoading ? (
              <div className={styles.dataLoading}>
                <Loader label="Загружаем данные" />
              </div>
            ) : columns.length === 0 ? (
              <div className={styles.dataEmpty}>{emptyHint}</div>
            ) : (
              <Swiper
                onSwiper={(swiper) => {
                  swiperRef.current = swiper;
                }}
                slidesPerView="auto"
                spaceBetween={0}
                className={styles.swiper}
              >
                {columns.map((col, idx) => (
                  <SwiperSlide key={`${col.date?.toISOString?.() ?? idx}`} className={styles.slide}>
                    <div className={styles.col}>
                      <div className={styles.colRow}>{periodLabel(col.date)}</div>
                      <div className={styles.colRow}>{formatCount(col.total)}</div>
                      <div className={styles.colRow}>{formatCount(col.risks)}</div>
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            )}
          </div>
        </div>

        <button
          type="button"
          className={`${styles.arrow} ${styles.arrowNext}`}
          aria-label="Следующие периоды"
          onClick={() => swiperRef.current?.slideNext()}
        >
          <Chevron direction="right" />
        </button>
      </div>
    </section>
  );
};

export default SummaryCarousel;
