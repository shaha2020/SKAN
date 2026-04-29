import { baseApi } from './baseApi';
import { differenceInCalendarDays } from 'date-fns';

const TONALITY_MAP = {
  any: 'Any',
  negative: 'Negative',
  neutral: 'Neutral',
  positive: 'Positive',
};

// Общее тело поиска (контекст + период + фильтры).
const buildSearchContextBody = (params) => {
  const {
    inn,
    tonality,
    startDate,
    endDate,
    maxFullness,
    inBusinessNews,
    onlyMainRole,
    onlyWithRiskFactors,
    excludeTechNews,
    excludeAnnouncements,
    excludeDigests,
  } = params;

  return {
    issueDateInterval: {
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
    },
    searchContext: {
      targetSearchEntitiesContext: {
        targetSearchEntities: [
          {
            type: 'company',
            sparkId: null,
            entityId: null,
            inn: String(inn),
            maxFullness: Boolean(maxFullness),
            inBusinessNews: inBusinessNews ? true : null,
          },
        ],
        onlyMainRole: Boolean(onlyMainRole),
        tonality: TONALITY_MAP[tonality] ?? 'Any',
        onlyWithRiskFactors: Boolean(onlyWithRiskFactors),
        riskFactors: { and: [], or: [], not: [] },
        themes: { and: [], or: [], not: [] },
      },
      themesFilter: { and: [], or: [], not: [] },
    },
    searchArea: {
      includedSources: [],
      excludedSources: [],
      includedSourceGroups: [],
      excludedSourceGroups: [],
    },
    attributeFilters: {
      excludeTechNews: Boolean(excludeTechNews),
      excludeAnnouncements: Boolean(excludeAnnouncements),
      excludeDigests: Boolean(excludeDigests),
    },
    similarMode: 'Duplicates',
  };
};

// POST /objectsearch — лимит сортировка (см. OpenAPI SearchQuery).
export const buildSearchPayload = (params) => ({
  ...buildSearchContextBody(params),
  limit: Number(params.limit),
  sortType: 'SourceInfluence',
  sortDirectionType: 'Desc',
});

// Интервал гистограммы: для коротких диапазонов — по дням (несколько столбцов), иначе по месяцам.
export const getHistogramIntervalType = (params) => {
  if (!params?.startDate || !params?.endDate) return 'Month';
  const start = new Date(params.startDate);
  const end = new Date(params.endDate);
  const spanDays = differenceInCalendarDays(end, start) + 1;
  if (spanDays <= 31) return 'Day';
  return 'Month';
};

// POST /objectsearch/histograms — без поля limit, с intervalType и histogramTypes.
export const buildHistogramPayload = (params) => ({
  ...buildSearchContextBody(params),
  intervalType: getHistogramIntervalType(params),
  histogramTypes: ['TotalDocuments', 'RiskFactors'],
});

export const searchApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getHistograms: builder.mutation({
      query: (payload) => ({
        url: '/objectsearch/histograms',
        method: 'POST',
        body: payload,
      }),
    }),
    searchObjects: builder.mutation({
      query: (payload) => ({
        url: '/objectsearch',
        method: 'POST',
        body: payload,
      }),
    }),
    getDocuments: builder.mutation({
      query: (ids) => ({
        url: '/documents',
        method: 'POST',
        body: { ids },
      }),
    }),
  }),
});

export const {
  useGetHistogramsMutation,
  useSearchObjectsMutation,
  useGetDocumentsMutation,
} = searchApi;
