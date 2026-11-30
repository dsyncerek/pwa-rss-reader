import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

/** Shared RTK Query API; features add their endpoints with `api.injectEndpoints`. */
export const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: '/api/' }),
  tagTypes: ['Article', 'Blog', 'Category'],
  refetchOnReconnect: true,
  endpoints: () => ({}),
});
