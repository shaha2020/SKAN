import { createSlice } from '@reduxjs/toolkit';


const initialState = {
  params: null,           
  histogramsData: null,   
  documentIds: [],        
  loadedDocuments: [],    
  loadedCount: 0,         
  status: 'idle',         
  error: null,
  searchListKey: 0,
};

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    startSearch(state, action) {
      state.searchListKey += 1;
      state.params = { ...action.payload };
      state.histogramsData = null;
      state.documentIds = [];
      state.loadedDocuments = [];
      state.loadedCount = 0;
      state.status = 'loading-summary';
      state.error = null;
    },
    setHistograms(state, action) {
      state.histogramsData = action.payload;
    },
    setDocumentIds(state, action) {
      state.documentIds = action.payload;
      state.status = 'loading-docs';
    },
    appendDocuments(state, action) {
      state.loadedDocuments.push(...action.payload);
      state.loadedCount = state.loadedDocuments.length;
      state.status = 'ready';
    },
    finishSearch(state) {
      state.status = 'ready';
    },
    failSearch(state, action) {
      state.status = 'error';
      state.error = action.payload ?? 'Произошла ошибка';
    },
    resetSearch() {
      return initialState;
    },
  },
});

export const {
  startSearch,
  setHistograms,
  setDocumentIds,
  appendDocuments,
  finishSearch,
  failSearch,
  resetSearch,
} = searchSlice.actions;

export const selectSearch = (state) => state.search;

export default searchSlice.reducer;
