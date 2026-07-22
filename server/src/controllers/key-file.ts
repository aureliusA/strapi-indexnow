import type { Core } from '@strapi/strapi';
import type { Context } from 'koa';

const keyFile = ({ strapi }: { strapi: Core.Strapi }) => ({
  async download(ctx: Context) {
    const { key } = await strapi.plugin('indexnow').service('configStore').getSettings();
    if (!key) return ctx.badRequest('No key generated yet');

    ctx.set('Content-Type', 'text/plain; charset=utf-8');
    ctx.set('Content-Disposition', `attachment; filename="${key}.txt"`);
    ctx.body = key;
  },
});

export default keyFile;
