import type { Core } from '@strapi/strapi';
import { buildUrl } from '../utils/url';

const pickEntity = (result: unknown): Record<string, any> | undefined => {
  if (!result || typeof result !== 'object') return undefined;
  if (Array.isArray(result)) return result[0];
  const withEntries = result as { entries?: unknown[] };
  if (Array.isArray(withEntries.entries)) return withEntries.entries[0] as Record<string, any>;
  return result as Record<string, any>;
};

const publishHooks = ({ strapi }: { strapi: Core.Strapi }) => ({
  register() {
    strapi.documents.use(async (context, next) => {
      const result = await next();

      try {
        if (context.action !== 'publish') return result;

        const configStore = strapi.plugin('indexnow').service('configStore');
        const settings = await configStore.getSettings();
        if (!settings.autoPingOnPublish || !settings.key || !settings.siteBaseUrl) {
          return result;
        }

        const mapping = (await configStore.getMappings()).find(
          (m) => m.enabled && m.uid === context.uid,
        );
        if (!mapping) return result;

        const entity = pickEntity(result);
        if (!entity) return result;

        const url = buildUrl(settings.siteBaseUrl, mapping.routePattern, entity);
        await strapi.plugin('indexnow').service('indexnow').submitSingle(url);
      } catch (error) {
        strapi.log.warn(`[indexnow] publish ping skipped: ${(error as Error).message}`);
      }

      return result;
    });
  },
});

export default publishHooks;
