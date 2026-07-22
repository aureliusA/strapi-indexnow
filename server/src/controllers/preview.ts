import type { Core, UID } from '@strapi/strapi';
import type { Context } from 'koa';
import { buildUrl, parseParams } from '../utils/url';

const SAMPLE_SIZE = 5;

const preview = ({ strapi }: { strapi: Core.Strapi }) => ({
  async run(ctx: Context) {
    const body = (ctx.request.body ?? {}) as Record<string, unknown>;
    const uid = String(body.uid ?? '').trim();
    const routePattern = String(body.routePattern ?? '').trim();

    const ct = strapi.contentTypes[uid as keyof typeof strapi.contentTypes];
    if (!uid || !ct) return ctx.badRequest('Unknown content type');
    if (!routePattern.startsWith('/')) return ctx.badRequest('Route must start with "/"');

    const paramFields = parseParams(routePattern);
    if (ct.kind === 'singleType' && paramFields.length) {
      return ctx.badRequest('Single types cannot use [param] tokens');
    }
    for (const field of paramFields) {
      if (!ct.attributes?.[field]) {
        return ctx.badRequest(`Field "${field}" does not exist on this content type`);
      }
    }

    const { siteBaseUrl } = await strapi.plugin('indexnow').service('configStore').getSettings();
    const baseUrl = siteBaseUrl || '';
    const documents = strapi.documents(uid as UID.ContentType);

    const urls: string[] = [];
    let total = 0;
    let skipped = 0;

    try {
      if (ct.kind === 'singleType') {
        const doc = await documents.findFirst({ status: 'published' });
        total = doc ? 1 : 0;
        if (doc) {
          try {
            urls.push(buildUrl(baseUrl, routePattern, doc));
          } catch {
            skipped += 1;
          }
        }
      } else {
        total = await documents.count({ status: 'published' });
        const entries = await documents.findMany({
          status: 'published',
          fields: paramFields,
          pagination: { start: 0, limit: SAMPLE_SIZE },
        });
        for (const entry of entries) {
          try {
            urls.push(buildUrl(baseUrl, routePattern, entry));
          } catch {
            skipped += 1;
          }
        }
      }
    } catch (error) {
      return ctx.badRequest(`Preview failed: ${(error as Error).message}`);
    }

    ctx.body = {
      data: {
        urls,
        total,
        sampled: urls.length + skipped,
        skipped,
        baseUrlSet: Boolean(siteBaseUrl),
      },
    };
  },
});

export default preview;
