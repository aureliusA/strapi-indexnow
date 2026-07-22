import type { IndexNowSettings } from '../types';

export type IndexNowPluginConfig = Partial<
  Pick<IndexNowSettings, 'endpoint' | 'autoPingOnPublish' | 'siteBaseUrl' | 'keyLocation'>
>;

export default {
  default: {
    endpoint: 'https://api.indexnow.org/indexnow',
    autoPingOnPublish: true,
    siteBaseUrl: '',
    keyLocation: null,
  } satisfies IndexNowPluginConfig,

  validator(config: IndexNowPluginConfig) {
    if (config.endpoint !== undefined && typeof config.endpoint !== 'string') {
      throw new Error('indexnow: "endpoint" must be a string');
    }
    if (
      config.autoPingOnPublish !== undefined &&
      typeof config.autoPingOnPublish !== 'boolean'
    ) {
      throw new Error('indexnow: "autoPingOnPublish" must be a boolean');
    }
    if (config.siteBaseUrl !== undefined && typeof config.siteBaseUrl !== 'string') {
      throw new Error('indexnow: "siteBaseUrl" must be a string');
    }
  },
};
