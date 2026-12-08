import { useFetchClient } from '@strapi/strapi/admin';
import { useMemo } from 'react';

import type {
  ContentTypeInfo,
  GenerateKeyResult,
  HistoryEntry,
  HistoryPage,
  IndexNowSettings,
  PreviewResult,
  ReindexResult,
  RouteMapping,
} from '../types';

const BASE = '/indexnow';

export const useIndexNowApi = () => {
  const { get, put, post, del } = useFetchClient();

  return useMemo(
    () => ({
      getSettings: async (): Promise<IndexNowSettings> => {
        const { data } = await get(`${BASE}/settings`);
        return data.data;
      },
      updateSettings: async (patch: Partial<IndexNowSettings>): Promise<IndexNowSettings> => {
        const { data } = await put(`${BASE}/settings`, patch);
        return data.data;
      },
      generateKey: async (key?: string): Promise<GenerateKeyResult> => {
        const { data } = await post(`${BASE}/key/generate`, key ? { key } : undefined);
        return data.data;
      },
      deleteKey: async (): Promise<IndexNowSettings> => {
        const { data } = await del(`${BASE}/key`);
        return data.data;
      },
      getContentTypes: async (): Promise<ContentTypeInfo[]> => {
        const { data } = await get(`${BASE}/content-types`);
        return data.data;
      },
      getMappings: async (): Promise<RouteMapping[]> => {
        const { data } = await get(`${BASE}/mappings`);
        return data.data;
      },
      saveMappings: async (mappings: RouteMapping[]): Promise<RouteMapping[]> => {
        const { data } = await put(`${BASE}/mappings`, { data: mappings });
        return data.data;
      },
      reindex: async (): Promise<ReindexResult> => {
        const { data } = await post(`${BASE}/reindex`);
        return data.data;
      },
      previewRoute: async (uid: string, routePattern: string): Promise<PreviewResult> => {
        const { data } = await post(`${BASE}/preview`, { uid, routePattern });
        return data.data;
      },
      getHistory: async (page: number, pageSize: number): Promise<HistoryPage> => {
        const { data } = await get(`${BASE}/history?page=${page}&pageSize=${pageSize}`);
        return data;
      },
      clearHistory: async (): Promise<HistoryEntry[]> => {
        const { data } = await del(`${BASE}/history`);
        return data.data;
      },
    }),
    [get, put, post, del],
  );
};
