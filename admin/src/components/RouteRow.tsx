import { useState } from 'react';
import { Box, Button, Field, Flex, IconButton, TextInput, Toggle, Typography } from '@strapi/design-system';
import { Cross, Eye, EyeStriked, Trash } from '@strapi/icons';
import { useNotification } from '@strapi/strapi/admin';

import { ContentTypeSelect } from './ContentTypeSelect';
import { useIndexNowApi } from '../api/useIndexNowApi';
import type { ContentTypeInfo, PreviewResult, RouteMapping } from '../types';

type Props = {
  row: RouteMapping;
  contentTypes: ContentTypeInfo[];
  error?: string;
  onChange: (patch: Partial<RouteMapping>) => void;
  onRemove: () => void;
};

const RouteRow = ({ row, contentTypes, error, onChange, onRemove }: Props) => {
  const { toggleNotification } = useNotification();
  const api = useIndexNowApi();
  const selected = contentTypes.find((ct) => ct.uid === row.uid);
  const placeholder = selected?.kind === 'singleType' ? '/about' : '/blog/[slug]';

  const [previewing, setPreviewing] = useState(false);
  const [preview, setPreview] = useState<PreviewResult | null>(null);

  const canPreview = Boolean(row.uid) && row.routePattern.trim().startsWith('/');

  const handlePreview = async () => {
    setPreviewing(true);
    try {
      const result = await api.previewRoute(row.uid, row.routePattern.trim());
      setPreview(result);
    } catch {
      setPreview(null);
      toggleNotification({
        type: 'danger',
        message: 'Preview failed — check the content type and route pattern',
      });
    } finally {
      setPreviewing(false);
    }
  };

  const togglePreview = () => {
    if (preview) {
      setPreview(null);
    } else {
      handlePreview();
    }
  };

  return (
    <Box
      padding={3}
      hasRadius
      background="neutral0"
      borderColor={error ? 'danger600' : 'neutral200'}
    >
      <Flex gap={3} alignItems="flex-end">
        <Box style={{ flex: '1 1 0' }}>
          <Field.Root name={`uid-${row.id}`}>
            <Field.Label>Content type</Field.Label>
            <ContentTypeSelect
              contentTypes={contentTypes}
              value={row.uid}
              hasError={Boolean(error)}
              onChange={(ct) => {
                setPreview(null);
                onChange({ uid: ct.uid, kind: ct.kind });
              }}
            />
          </Field.Root>
        </Box>

        <Box style={{ flex: '1 1 0' }}>
          <Field.Root name={`route-${row.id}`}>
            <Field.Label>Route pattern</Field.Label>
            <TextInput
              placeholder={placeholder}
              value={row.routePattern}
              hasError={Boolean(error)}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setPreview(null);
                onChange({ routePattern: e.target.value });
              }}
            />
          </Field.Root>
        </Box>

        <Field.Root name={`enabled-${row.id}`}>
          <Field.Label>Enabled</Field.Label>
          <Toggle
            onLabel="On"
            offLabel="Off"
            checked={row.enabled}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              onChange({ enabled: e.target.checked })
            }
          />
        </Field.Root>

        <IconButton
          label={preview ? 'Hide routes' : 'Preview routes'}
          variant={preview ? 'secondary' : 'ghost'}
          disabled={(!canPreview && !preview) || previewing}
          onClick={togglePreview}
        >
          {preview ? <EyeStriked /> : <Eye />}
        </IconButton>

        <IconButton label="Delete" variant="ghost" onClick={onRemove}>
          <Trash />
        </IconButton>
      </Flex>

      {error && (
        <Box paddingTop={2}>
          <Typography variant="pi" textColor="danger600">
            {error}
          </Typography>
        </Box>
      )}

      {preview && (
        <Box
          marginTop={3}
          padding={3}
          hasRadius
          background="neutral100"
          borderColor="neutral200"
        >
          <Flex justifyContent="space-between" alignItems="center" paddingBottom={2}>
            <Typography variant="pi" fontWeight="bold">
              {preview.total === 0
                ? 'No published entries to preview'
                : `Showing ${preview.urls.length} of ${preview.total} published ${
                    preview.total === 1 ? 'entry' : 'entries'
                  }`}
            </Typography>
            <Flex gap={2}>
              <Button variant="tertiary" startIcon={<Eye />} loading={previewing} onClick={handlePreview}>
                Refresh
              </Button>
              <IconButton label="Close preview" variant="ghost" onClick={() => setPreview(null)}>
                <Cross />
              </IconButton>
            </Flex>
          </Flex>

          {!preview.baseUrlSet && (
            <Box paddingBottom={2}>
              <Typography variant="pi" textColor="warning600">
                Site base URL is not set — URLs below are relative. Set it on the Setup tab.
              </Typography>
            </Box>
          )}

          {preview.skipped > 0 && (
            <Box paddingBottom={2}>
              <Typography variant="pi" textColor="warning600">
                {preview.skipped} entr{preview.skipped === 1 ? 'y was' : 'ies were'} skipped
                (missing a value for a [param] field).
              </Typography>
            </Box>
          )}

          <Flex direction="column" alignItems="stretch" gap={1}>
            {preview.urls.map((url) => (
              <Typography key={url} variant="pi" textColor="neutral700">
                {url}
              </Typography>
            ))}
          </Flex>
        </Box>
      )}
    </Box>
  );
};

export { RouteRow };
