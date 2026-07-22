import { useEffect, useState } from 'react';
import { Box, Button, EmptyStateLayout, Flex, Loader, Typography } from '@strapi/design-system';
import { Plus } from '@strapi/icons';
import { useNotification } from '@strapi/strapi/admin';

import { RouteRow } from '../components/RouteRow';
import { useIndexNowApi } from '../api/useIndexNowApi';
import type { ContentTypeInfo, MappingError, RouteMapping } from '../types';

const emptyRow = (): RouteMapping => ({
  id: crypto.randomUUID(),
  uid: '',
  kind: 'collectionType',
  routePattern: '',
  paramFields: [],
  enabled: true,
});

const extractErrors = (error: unknown): MappingError[] => {
  const details = (error as { response?: { data?: { error?: { details?: { errors?: MappingError[] } } } } })
    ?.response?.data?.error?.details?.errors;
  return Array.isArray(details) ? details : [];
};

const RoutesTab = () => {
  const { toggleNotification } = useNotification();
  const api = useIndexNowApi();

  const [rows, setRows] = useState<RouteMapping[]>([]);
  const [contentTypes, setContentTypes] = useState<ContentTypeInfo[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.getMappings(), api.getContentTypes()])
      .then(([mappings, types]) => {
        setRows(mappings);
        setContentTypes(types);
      })
      .catch(() =>
        toggleNotification({ type: 'danger', message: 'Failed to load route mappings' }),
      )
      .finally(() => setLoading(false));
  }, [api, toggleNotification]);

  const addRow = () => setRows((prev) => [...prev, emptyRow()]);

  const updateRow = (id: string, patch: Partial<RouteMapping>) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const removeRow = (id: string) => setRows((prev) => prev.filter((row) => row.id !== id));

  const handleSave = async () => {
    setSaving(true);
    setErrors({});
    try {
      const saved = await api.saveMappings(rows);
      setRows(saved);
      toggleNotification({ type: 'success', message: 'Route mappings saved' });
    } catch (error) {
      const rowErrors = extractErrors(error);
      if (rowErrors.length) {
        setErrors(Object.fromEntries(rowErrors.map((e) => [e.id, e.message])));
        toggleNotification({ type: 'danger', message: 'Some rows are invalid — see the errors below' });
      } else {
        toggleNotification({ type: 'danger', message: 'Failed to save route mappings' });
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Flex justifyContent="center" padding={8}>
        <Loader>Loading…</Loader>
      </Flex>
    );
  }

  return (
    <Flex direction="column" alignItems="stretch" gap={4}>
      <Flex justifyContent="space-between" alignItems="center">
        <Typography variant="pi" textColor="neutral600">
          Map content types to public-site routes. Use [field] tokens for collection types
          (e.g. /blog/[slug]).
        </Typography>
        <Flex gap={2}>
          <Button variant="secondary" startIcon={<Plus />} onClick={addRow}>
            Add route
          </Button>
          <Button loading={saving} onClick={handleSave}>
            Save
          </Button>
        </Flex>
      </Flex>

      {rows.length === 0 ? (
        <Box paddingTop={4}>
          <EmptyStateLayout
            content="No route mappings yet. Add one to start notifying IndexNow on publish."
            action={
              <Button variant="secondary" startIcon={<Plus />} onClick={addRow}>
                Add route
              </Button>
            }
          />
        </Box>
      ) : (
        <Flex direction="column" alignItems="stretch" gap={3}>
          {rows.map((row) => (
            <RouteRow
              key={row.id}
              row={row}
              contentTypes={contentTypes}
              error={errors[row.id]}
              onChange={(patch) => updateRow(row.id, patch)}
              onRemove={() => removeRow(row.id)}
            />
          ))}
        </Flex>
      )}
    </Flex>
  );
};

export { RoutesTab };
