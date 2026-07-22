import type { Core, UID } from '@strapi/strapi';
import type { Context } from 'koa';
import { buildUrl } from '../utils/url';

const PAGE_SIZE = 100;

const reindex = ({ strapi }: { strapi: Core.Strapi }) => ({
  async run(ctx: Context) {
    const configStore = strapi.plugin('indexnow').service('configStore');
    const { siteBaseUrl, key } = await configStore.getSettings();

    if (!key) return ctx.badRequest('No key generated yet');
    if (!siteBaseUrl) return ctx.badRequest('siteBaseUrl is not set');

    const mappings = (await configStore.getMappings()).filter((m) => m.enabled);
    const urls = new Set<string>();
    let skipped = 0;

    for (const mapping of mappings) {
      const uid = mapping.uid as UID.ContentType;
      try {
        if (mapping.kind === 'singleType') {
          const doc = await strapi.documents(uid).findFirst({ status: 'published' });
          if (doc) urls.add(buildUrl(siteBaseUrl, mapping.routePattern, doc));
        } else {
          let start = 0;
          let page: Awaited<ReturnType<ReturnType<typeof strapi.documents>['findMany']>>;
          do {
            page = await strapi.documents(uid).findMany({
              status: 'published',
              fields: mapping.paramFields,
              pagination: { start, limit: PAGE_SIZE },
            });
            for (const entry of page) {
              try {
                urls.add(buildUrl(siteBaseUrl, mapping.routePattern, entry));
              } catch {
                skipped += 1;
              }
            }
            start += PAGE_SIZE;
          } while (page.length === PAGE_SIZE);
        }
      } catch (error) {
        strapi.log.warn(
          `[indexnow] reindex mapping ${mapping.uid} failed: ${(error as Error).message}`,
        );
      }
    }

    const result = await strapi
      .plugin('indexnow')
      .service('indexnow')
      .submitBatch([...urls]);

    ctx.body = { data: { submitted: urls.size, skipped, ...result } };
  },
});

export default reindex;
