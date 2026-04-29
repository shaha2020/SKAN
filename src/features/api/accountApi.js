import { baseApi } from './baseApi';

export const accountApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAccountInfo: builder.query({
      query: () => ({ url: '/account/info', method: 'GET' }),
      providesTags: ['Account'],
    }),
  }),
});

export const { useGetAccountInfoQuery } = accountApi;
