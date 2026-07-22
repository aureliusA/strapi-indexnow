import { randomUUID } from 'crypto';
import type { Core } from '@strapi/strapi';
import type { HistoryEntry, IndexNowSettings } from '../types';

const CHUNK = 10000;

type BatchResult = { host: string; count: number; status: number };

const indexnow = ({ strapi }: { strapi: Core.Strapi }) => {
  const getSettings = (): Promise<IndexNowSettings> =>
    strapi.plugin('indexnow').service('configStore').getSettings();

  const record = async (
    type: HistoryEntry['type'],
    urls: string[],
    response: HistoryEntry['response'],
  ) => {
    try {
      await strapi
        .plugin('indexnow')
        .service('configStore')
        .addHistory({ id: randomUUID(), date: new Date().toISOString(), type, urls, response });
    } catch (error) {
      strapi.log.warn(`[indexnow] failed to record history: ${(error as Error).message}`);
    }
  };

  return {
    async submitSingle(url: string) {
      const { key, endpoint, keyLocation } = await getSettings();
      if (!key) throw new Error('IndexNow key not generated');

      const base = endpoint.replace(/\/indexnow\/?$/, '');
      const qs = new URLSearchParams({ url, key });
      if (keyLocation) qs.set('keyLocation', keyLocation);

      const res = await fetch(`${base}/indexnow?${qs.toString()}`);
      strapi.log.info(`[indexnow] ${res.status} ${url}`);
      await record('single', [url], { status: res.status });
      return { status: res.status, url };
    },

    async submitBatch(urls: string[]) {
      const { key, endpoint, keyLocation } = await getSettings();
      if (!key) throw new Error('IndexNow key not generated');
      if (urls.length === 0) return { batches: [] as BatchResult[], submitted: 0 };

      const byHost = new Map<string, string[]>();
      for (const url of urls) {
        let host: string;
        try {
          host = new URL(url).host;
        } catch {
          strapi.log.warn(`[indexnow] skipping invalid url: ${url}`);
          continue;
        }
        const list = byHost.get(host) ?? [];
        list.push(url);
        byHost.set(host, list);
      }

      const batches: BatchResult[] = [];
      for (const [host, list] of byHost) {
        for (let i = 0; i < list.length; i += CHUNK) {
          const urlList = list.slice(i, i + CHUNK);
          const body: Record<string, unknown> = { host, key, urlList };
          if (keyLocation) body.keyLocation = keyLocation;

          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify(body),
          });
          strapi.log.info(
            `[indexnow] batch host=${host} count=${urlList.length} status=${res.status}`,
          );
          batches.push({ host, count: urlList.length, status: res.status });
        }
      }

      await record('batch', urls, { submitted: urls.length, batches });
      return { batches, submitted: urls.length };
    },
  };
};

export default indexnow;
