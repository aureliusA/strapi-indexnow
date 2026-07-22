import { randomUUID } from 'crypto';
import type { Core } from '@strapi/strapi';
import type { Context } from 'koa';
import { parseParams } from '../utils/url';
import type { RouteMapping } from '../types';

const routesConfig = ({ strapi }: { strapi: Core.Strapi }) => {
  const configStore = () => strapi.plugin('indexnow').service('configStore');

  return {
    async find(ctx: Context) {
      ctx.body = { data: await configStore().getMappings() };
    },

    async update(ctx: Context) {
      const incoming = ((ctx.request.body as { data?: unknown })?.data ?? []) as RouteMapping[];
      if (!Array.isArray(incoming)) {
        return ctx.badRequest('Expected "data" to be an array');
      }

      const errors: { id: string; message: string }[] = [];
      const normalized: RouteMapping[] = [];

      for (const raw of incoming) {
        const mapping: RouteMapping = {
          id: raw.id || randomUUID(),
          uid: raw.uid,
          kind: 'collectionType',
          routePattern: (raw.routePattern ?? '').trim(),
          paramFields: [],
          enabled: raw.enabled !== false,
        };

        const ct = strapi.contentTypes[mapping.uid as keyof typeof strapi.contentTypes];
        if (!mapping.uid || !ct) {
          errors.push({ id: mapping.id, message: 'Unknown content type' });
          normalized.push(mapping);
          continue;
        }

        mapping.kind = ct.kind;
        mapping.paramFields = parseParams(mapping.routePattern);
        const displayName = ct.info?.displayName ?? mapping.uid;

        if (!mapping.routePattern.startsWith('/')) {
          errors.push({ id: mapping.id, message: 'Route must start with "/"' });
        }
        if (ct.kind === 'singleType' && mapping.paramFields.length) {
          errors.push({ id: mapping.id, message: 'Single types cannot use [param] tokens' });
        }
        if (ct.kind === 'collectionType' && mapping.paramFields.length === 0) {
          errors.push({
            id: mapping.id,
            message: 'Collection routes need at least one [param] (e.g. [slug])',
          });
        }
        for (const field of mapping.paramFields) {
          if (!ct.attributes?.[field]) {
            errors.push({
              id: mapping.id,
              message: `Field "${field}" does not exist on ${displayName}`,
            });
          }
        }

        normalized.push(mapping);
      }

      if (errors.length) {
        return ctx.badRequest('Invalid route mappings', { errors });
      }

      ctx.body = { data: await configStore().setMappings(normalized) };
    },
  };
};

export default routesConfig;
