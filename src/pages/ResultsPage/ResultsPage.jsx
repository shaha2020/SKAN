import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';

import DocumentCard from '../../components/DocumentCard/DocumentCard';
import Loader from '../../components/Loader/Loader';
import SummaryCarousel from '../../components/SummaryCarousel/SummaryCarousel';
import {
  appendDocuments,
  failSearch,
  finishSearch,
  selectSearch,
  setDocumentIds,
  setHistograms,
  startSearch,
} from '../../features/search/searchSlice';
import {
  buildHistogramPayload,
  buildSearchPayload,
  getHistogramIntervalType,
  useGetDocumentsMutation,
  useGetHistogramsMutation,
  useSearchObjectsMutation,
} from '../../features/api/searchApi';
import { store } from '../../app/store';
import { mergeHistogramColumns } from '../../utils/histogram';
import { normalizeScanDocument } from '../../utils/scanDocument';

import heroImg from '../../assets/images/results-search-hero.png';

import styles from './ResultsPage.module.scss';

const PAGE_SIZE = 10;

const INITIAL_VISIBLE_DOCS = 2;

const pickErrorMessage = (err) => {
  if (!err) return 'Произошла ошибка';
  if (typeof err === 'string') return err;
  const data = err?.data;
  if (typeof data === 'string') return data;
  if (data?.message) return String(data.message);
  if (data?.title) return String(data.title);
  if (err?.error) return String(err.error);
  return 'Не удалось выполнить запрос';
};

const DocumentsListBlock = ({
  loadedDocuments,
  documentIds,
  loadedCount,
  loadingInitial,
}) => {
  const dispatch = useDispatch();
  const [getDocuments] = useGetDocumentsMutation();
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_DOCS);
  const [moreLoading, setMoreLoading] = useState(false);

  const displayedDocuments = useMemo(
    () => loadedDocuments.slice(0, visibleCount),
    [loadedDocuments, visibleCount],
  );

  const canRevealLocally = visibleCount < loadedDocuments.length;
  const canFetchFromApi = loadedCount < documentIds.length;
  const showMoreButton =
    loadedDocuments.length > 0 && (canRevealLocally || canFetchFromApi);

  const handleShowMore = useCallback(async () => {
    if (visibleCount < loadedDocuments.length) {
      setVisibleCount(loadedDocuments.length);
      return;
    }
    if (!documentIds.length || loadedCount >= documentIds.length || moreLoading) {
      return;
    }
    const next = documentIds.slice(loadedCount, loadedCount + PAGE_SIZE);
    if (next.length === 0) return;

    setMoreLoading(true);
    try {
      const raw = await getDocuments(next).unwrap();
      const normalized = raw.map(normalizeScanDocument).filter(Boolean);
      dispatch(appendDocuments(normalized));
      setVisibleCount(selectSearch(store.getState()).loadedDocuments.length);
    } catch (e) {
      dispatch(failSearch(pickErrorMessage(e)));
    } finally {
      setMoreLoading(false);
    }
  }, [
    visibleCount,
    loadedDocuments.length,
    documentIds,
    loadedCount,
    moreLoading,
    getDocuments,
    dispatch,
  ]);

  if (loadingInitial) {
    return (
      <div className={styles.docsLoading}>
        <Loader label="Загружаем документы" />
      </div>
    );
  }

  if (loadedDocuments.length === 0) {
    return (
      <p className={styles.emptyDocs}>
        По вашему запросу ничего не найдено. Измените параметры и попробуйте снова.
      </p>
    );
  }

  return (
    <>
      <div className={styles.grid}>
        {displayedDocuments.map((doc, index) => (
          <DocumentCard
            key={doc.id ? String(doc.id) : `doc-${index}`}
            doc={doc}
          />
        ))}
      </div>

      {showMoreButton && (
        <div className={styles.moreWrap}>
          <button
            type="button"
            className={styles.moreBtn}
            onClick={handleShowMore}
            disabled={moreLoading}
          >
            {moreLoading ? 'Загрузка…' : 'Показать больше'}
          </button>
        </div>
      )}
    </>
  );
};

const ResultsPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const {
    params,
    histogramsData,
    documentIds,
    loadedDocuments,
    loadedCount,
    status,
    error,
    searchListKey,
  } = useSelector(selectSearch);

  const [getHistograms] = useGetHistogramsMutation();
  const [searchObjects] = useSearchObjectsMutation();
  const [getDocuments] = useGetDocumentsMutation();
  const searchRunId = useRef(0);

  const columns = useMemo(
    () => mergeHistogramColumns(histogramsData),
    [histogramsData],
  );

  const totalFound = documentIds.length;
  const showHero = status === 'loading-summary';

  useEffect(() => {
    if (!params) {
      navigate('/search', { replace: true });
    }
  }, [params, navigate]);

  useEffect(() => {
    if (!params || status !== 'loading-summary') return undefined;

    const runId = ++searchRunId.current;

    (async () => {
      try {
        const histPayload = buildHistogramPayload(params);
        const searchPayload = buildSearchPayload(params);

        const settled = await Promise.allSettled([
          getHistograms(histPayload).unwrap(),
          searchObjects(searchPayload).unwrap(),
        ]);

        if (runId !== searchRunId.current) return;

        const [hSettled, sSettled] = settled;

        if (hSettled.status === 'fulfilled') {
          dispatch(setHistograms(hSettled.value));
        } else {
          dispatch(setHistograms(null));
        }

        if (runId !== searchRunId.current) return;

        if (sSettled.status !== 'fulfilled') {
          throw sSettled.reason;
        }

        const sRes = sSettled.value;
        const ids = (sRes.items ?? [])
          .map((it) => it.encodedId)
          .filter(Boolean);

        dispatch(setDocumentIds(ids));

        if (runId !== searchRunId.current) return;

        const batch = ids.slice(0, PAGE_SIZE);
        if (batch.length === 0) {
          dispatch(finishSearch());
          return;
        }

        const rawDocs = await getDocuments(batch).unwrap();

        if (runId !== searchRunId.current) return;

        const normalized = rawDocs
          .map(normalizeScanDocument)
          .filter(Boolean);
        dispatch(appendDocuments(normalized));
      } catch (e) {
        if (runId !== searchRunId.current) return;
        dispatch(failSearch(pickErrorMessage(e)));
      }
    })();

    return () => {
      searchRunId.current += 1;
    };

  }, [params, dispatch, getHistograms, searchObjects, getDocuments]);

  const repeatSearch = () => {
    if (params) dispatch(startSearch(params));
  };

  if (!params) {
    return null;
  }

  return (
    <div className={styles.page}>
      {showHero && (
        <section className={styles.hero} aria-busy="true">
          <div className={styles.heroInner}>
            <div className={styles.heroText}>
              <h1 className={styles.heroTitle}>Ищем. Скоро будут результаты</h1>
              <p className={styles.heroSubtitle}>
                Поиск может занять некоторое время, просим сохранять терпение.
              </p>
            </div>
            <img
              src={heroImg}
              alt=""
              className={styles.heroImg}
            />
          </div>
        </section>
      )}

      <div className={styles.container}>
        {status === 'error' && (
          <div className={styles.errorBanner} role="alert">
            <p>{error}</p>
            <div className={styles.errorActions}>
              <button type="button" className={styles.retryBtn} onClick={repeatSearch}>
                Попробовать снова
              </button>
              <Link to="/search" className={styles.linkMuted}>
                Вернуться к параметрам поиска
              </Link>
            </div>
          </div>
        )}

        {!showHero && status !== 'error' && (
          <>
            <SummaryCarousel
              columns={columns}
              totalFound={totalFound}
              histogramLoading={false}
              emptyHint="Нет данных для диаграммы по этому запросу."
              dateRangeStart={params.startDate}
              dateRangeEnd={params.endDate}
              histogramGranularity={
                getHistogramIntervalType(params) === 'Day' ? 'day' : 'month'
              }
            />

            <section className={styles.docsSection}>
              <h2 className={styles.docsTitle}>список документов</h2>

              <DocumentsListBlock
                key={searchListKey}
                loadedDocuments={loadedDocuments}
                documentIds={documentIds}
                loadedCount={loadedCount}
                loadingInitial={status === 'loading-docs' && loadedCount === 0}
              />
            </section>
          </>
        )}
      </div>
    </div>
  );
};

export default ResultsPage;
