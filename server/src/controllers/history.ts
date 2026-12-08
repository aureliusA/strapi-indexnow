import type { Core } from '@strapi/strapi';
import type { Context } from 'koa';

import type { HistoryPage } from '../types';

const history = ({ strapi }: { strapi: Core.Strapi }) => {
  const configStore = () => strapi.plugin('indexnow').service('configStore');

  return {
    async find(ctx: Context) {
      // Garbage falls back to the default; page is capped at 10000, pageSize at 100.
      const page = Math.max(1, Math.min(parseInt(String(ctx.query.page), 10) || 1, 10_000));
      const pageSize = Math.max(1, Math.min(parseInt(String(ctx.query.pageSize), 10) || 25, 100));
      const { entries, total } = await configStore().getHistoryPage(page, pageSize);
      const body: HistoryPage = {
        data: entries,
        meta: {
          pagination: { page, pageSize, pageCount: Math.ceil(total / pageSize), total },
        },
      };
      ctx.body = body;
    },

    async clear(ctx: Context) {
      await configStore().clearHistory();
      ctx.body = { data: [] };
    },
  };
};

export default history;
