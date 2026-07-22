import type { Core } from '@strapi/strapi';
import type { Context } from 'koa';

const URL_SAFE_TYPES = ['string', 'uid', 'integer', 'biginteger'];

const contentTypes = ({ strapi }: { strapi: Core.Strapi }) => ({
  async list(ctx: Context) {
    const data = Object.values(strapi.contentTypes)
      .filter((ct) => ct.uid.startsWith('api::'))
      .map((ct) => ({
        uid: ct.uid,
        kind: ct.kind,
        displayName: ct.info?.displayName ?? ct.uid,
        attributes: Object.entries(ct.attributes ?? {})
          .filter(([, attr]) => URL_SAFE_TYPES.includes((attr as { type: string }).type))
          .map(([name]) => name),
      }));

    ctx.body = { data };
  },
});

export default contentTypes;
