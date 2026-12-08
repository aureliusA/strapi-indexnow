import type { Core } from '@strapi/strapi';
import type { IndexNowPluginConfig } from '../config';
import type { HistoryEntry, IndexNowSettings, RouteMapping } from '../types';

const STORE_SETTINGS = 'settings';
const STORE_MAPPINGS = 'mappings';
const STORE_HISTORY = 'history';

const HISTORY_LIMIT = 200;

const configStore = ({ strapi }: { strapi: Core.Strapi }) => {
  const store = () => strapi.store({ type: 'plugin', name: 'indexnow' });

  const defaults = (): IndexNowSettings => {
    const cfg = strapi.config.get(
      'plugin::indexnow',
      {} as IndexNowPluginConfig,
    ) as IndexNowPluginConfig;

    return {
      key: null,
      siteBaseUrl: cfg.siteBaseUrl ?? '',
      endpoint: cfg.endpoint ?? 'https://api.indexnow.org/indexnow',
      keyLocation: cfg.keyLocation ?? null,
      autoPingOnPublish: cfg.autoPingOnPublish ?? true,
    };
  };

  return {
    async getSettings(): Promise<IndexNowSettings> {
      const stored = (await store().get({
        key: STORE_SETTINGS,
      })) as Partial<IndexNowSettings> | null;

      return { ...defaults(), ...(stored ?? {}) };
    },

    async setSettings(patch: Partial<IndexNowSettings>): Promise<IndexNowSettings> {
      const next = { ...(await this.getSettings()), ...patch };
      await store().set({ key: STORE_SETTINGS, value: next });
      return next;
    },

    async getMappings(): Promise<RouteMapping[]> {
      return (
        ((await store().get({ key: STORE_MAPPINGS })) as RouteMapping[] | null) ?? []
      );
    },

    async setMappings(value: RouteMapping[]): Promise<RouteMapping[]> {
      await store().set({ key: STORE_MAPPINGS, value });
      return value;
    },

    async getHistory(): Promise<HistoryEntry[]> {
      return ((await store().get({ key: STORE_HISTORY })) as HistoryEntry[] | null) ?? [];
    },

    async getHistoryPage(
      page: number,
      pageSize: number,
    ): Promise<{ entries: HistoryEntry[]; total: number }> {
      const list = await this.getHistory();
      return {
        entries: list.slice((page - 1) * pageSize, page * pageSize),
        total: list.length,
      };
    },

    async addHistory(entry: HistoryEntry): Promise<void> {
      const list = await this.getHistory();
      list.unshift(entry);
      await store().set({ key: STORE_HISTORY, value: list.slice(0, HISTORY_LIMIT) });
    },

    async clearHistory(): Promise<void> {
      await store().set({ key: STORE_HISTORY, value: [] });
    },
  };
};

export default configStore;
