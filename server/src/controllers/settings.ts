import type { Core } from '@strapi/strapi';
import type { Context } from 'koa';
import { generateKey, KEY_REGEX } from '../utils/url';

const settings = ({ strapi }: { strapi: Core.Strapi }) => {
  const configStore = () => strapi.plugin('indexnow').service('configStore');

  return {
    async find(ctx: Context) {
      ctx.body = { data: await configStore().getSettings() };
    },

    async update(ctx: Context) {
      const body = (ctx.request.body ?? {}) as Record<string, unknown>;
      const patch: Record<string, unknown> = {};

      if ('siteBaseUrl' in body) {
        const value = String(body.siteBaseUrl ?? '').trim();
        if (value) {
          try {
            new URL(value);
          } catch {
            return ctx.badRequest('siteBaseUrl must be a valid URL');
          }
        }
        patch.siteBaseUrl = value.replace(/\/+$/, '');
      }

      if ('endpoint' in body) {
        const value = String(body.endpoint ?? '').trim();
        try {
          new URL(value);
        } catch {
          return ctx.badRequest('endpoint must be a valid URL');
        }
        patch.endpoint = value;
      }

      if ('keyLocation' in body) {
        const value = body.keyLocation ? String(body.keyLocation).trim() : '';
        patch.keyLocation = value || null;
      }

      if ('autoPingOnPublish' in body) {
        patch.autoPingOnPublish = Boolean(body.autoPingOnPublish);
      }

      ctx.body = { data: await configStore().setSettings(patch) };
    },

    async generateKey(ctx: Context) {
      const body = (ctx.request.body ?? {}) as Record<string, unknown>;
      const provided = body.key !== undefined && body.key !== null ? String(body.key).trim() : '';

      let key: string;
      if (provided) {
        if (!KEY_REGEX.test(provided)) {
          return ctx.badRequest('key must be 8–128 characters of letters, digits, or hyphens');
        }
        key = provided;
      } else {
        key = generateKey();
      }

      const next = await configStore().setSettings({ key });
      ctx.body = {
        data: {
          key,
          fileName: `${key}.txt`,
          fileUrlHint: next.siteBaseUrl ? `${next.siteBaseUrl}/${key}.txt` : null,
        },
      };
    },

    async deleteKey(ctx: Context) {
      ctx.body = { data: await configStore().setSettings({ key: null }) };
    },
  };
};

export default settings;
