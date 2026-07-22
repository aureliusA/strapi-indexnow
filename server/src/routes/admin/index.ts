const adminPolicies = ['admin::isAuthenticatedAdmin'];

export default () => ({
  type: 'admin',
  routes: [
    {
      method: 'GET',
      path: '/settings',
      handler: 'settings.find',
      config: { policies: adminPolicies },
    },
    {
      method: 'PUT',
      path: '/settings',
      handler: 'settings.update',
      config: { policies: adminPolicies },
    },
    {
      method: 'POST',
      path: '/key/generate',
      handler: 'settings.generateKey',
      config: { policies: adminPolicies },
    },
    {
      method: 'DELETE',
      path: '/key',
      handler: 'settings.deleteKey',
      config: { policies: adminPolicies },
    },
    {
      method: 'GET',
      path: '/key/download',
      handler: 'key-file.download',
      config: { policies: adminPolicies },
    },
    {
      method: 'GET',
      path: '/content-types',
      handler: 'content-types.list',
      config: { policies: adminPolicies },
    },
    {
      method: 'GET',
      path: '/mappings',
      handler: 'routes-config.find',
      config: { policies: adminPolicies },
    },
    {
      method: 'PUT',
      path: '/mappings',
      handler: 'routes-config.update',
      config: { policies: adminPolicies },
    },
    {
      method: 'POST',
      path: '/reindex',
      handler: 'reindex.run',
      config: { policies: adminPolicies },
    },
    {
      method: 'POST',
      path: '/preview',
      handler: 'preview.run',
      config: { policies: adminPolicies },
    },
    {
      method: 'GET',
      path: '/history',
      handler: 'history.find',
      config: { policies: adminPolicies },
    },
    {
      method: 'DELETE',
      path: '/history',
      handler: 'history.clear',
      config: { policies: adminPolicies },
    },
  ],
});
