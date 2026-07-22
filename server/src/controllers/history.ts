import type { Core } from '@strapi/strapi';
import type { Context } from 'koa';

const history = ({ strapi }: { strapi: Core.Strapi }) => {
  const configStore = () => strapi.plugin('indexnow').service('configStore');

  return {
    async find(ctx: Context) {
      ctx.body = { data: await configStore().getHistory() };
    },

    async clear(ctx: Context) {
      await configStore().clearHistory();
      ctx.body = { data: [] };
    },
  };
};

export default history;
