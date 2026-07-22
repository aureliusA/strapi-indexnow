import type { Core } from '@strapi/strapi';

const bootstrap = ({ strapi }: { strapi: Core.Strapi }) => {
  strapi.plugin('indexnow').service('publishHooks').register();
};

export default bootstrap;
