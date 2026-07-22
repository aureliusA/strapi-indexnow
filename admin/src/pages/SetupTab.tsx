import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Field,
  Flex,
  Loader,
  TextInput,
  Toggle,
  Typography,
} from '@strapi/design-system';
import { Download, Key, Trash } from '@strapi/icons';
import { useNotification } from '@strapi/strapi/admin';
import { useIntl } from 'react-intl';

import { useIndexNowApi } from '../api/useIndexNowApi';
import { getTranslation } from '../utils/getTranslation';
import type { IndexNowSettings } from '../types';

const KEY_REGEX = /^[a-zA-Z0-9-]{8,128}$/;

const downloadKeyFile = (key: string) => {
  const blob = new Blob([key], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${key}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

const SetupTab = () => {
  const { formatMessage } = useIntl();
  const { toggleNotification } = useNotification();
  const api = useIndexNowApi();

  const [settings, setSettings] = useState<IndexNowSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [useOwnKey, setUseOwnKey] = useState(false);
  const [customKey, setCustomKey] = useState('');

  useEffect(() => {
    api
      .getSettings()
      .then(setSettings)
      .catch(() =>
        toggleNotification({ type: 'danger', message: 'Failed to load IndexNow settings' }),
      );
  }, [api, toggleNotification]);

  const patch = (key: keyof IndexNowSettings, value: unknown) =>
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));

  const handleGenerate = async () => {
    const ownKey = useOwnKey ? customKey.trim() : '';

    if (useOwnKey && !KEY_REGEX.test(ownKey)) {
      toggleNotification({
        type: 'danger',
        message: 'Key must be 8–128 characters of letters, digits, or hyphens',
      });
      return;
    }

    setGenerating(true);
    try {
      const result = await api.generateKey(ownKey || undefined);
      patch('key', result.key);
      setCustomKey('');
      setUseOwnKey(false);
      downloadKeyFile(result.key);
      toggleNotification({
        type: 'success',
        message: `Key saved. Deploy ${result.fileName} to your site root.`,
      });
    } catch {
      toggleNotification({ type: 'danger', message: 'Failed to save key' });
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async () => {
    if (
      // eslint-disable-next-line no-alert
      !window.confirm(
        formatMessage({
          id: getTranslation('setup.delete.confirm'),
          defaultMessage:
            'Deleting the key invalidates the current key file. Search engines will reject submissions until you create and deploy a new key. Continue?',
        }),
      )
    ) {
      return;
    }

    setDeleting(true);
    try {
      await api.deleteKey();
      patch('key', null);
      toggleNotification({
        type: 'success',
        message: 'Key deleted. Generate or paste a new one, then deploy its file.',
      });
    } catch {
      toggleNotification({ type: 'danger', message: 'Failed to delete key' });
    } finally {
      setDeleting(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const next = await api.updateSettings({
        siteBaseUrl: settings.siteBaseUrl,
        endpoint: settings.endpoint,
        keyLocation: settings.keyLocation,
        autoPingOnPublish: settings.autoPingOnPublish,
      });
      setSettings(next);
      toggleNotification({ type: 'success', message: 'Settings saved' });
    } catch {
      toggleNotification({ type: 'danger', message: 'Failed to save settings (check the URLs)' });
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <Flex justifyContent="center" padding={8}>
        <Loader>Loading…</Loader>
      </Flex>
    );
  }

  const keyFileUrl =
    settings.key && settings.siteBaseUrl
      ? `${settings.siteBaseUrl.replace(/\/+$/, '')}/${settings.key}.txt`
      : null;

  return (
    <Flex direction="column" alignItems="stretch" gap={6}>
      <Box>
        <Typography variant="delta" tag="h2">
          {formatMessage({ id: getTranslation('setup.key.title'), defaultMessage: 'API key' })}
        </Typography>
        <Box paddingTop={2} paddingBottom={4}>
          <Typography variant="pi" textColor="neutral600">
            {settings.key
              ? `Current key: ${settings.key}`
              : 'No key yet. Generate one or paste your own, then deploy the file to your site root.'}
          </Typography>
        </Box>

        {settings.key ? (
          <Flex gap={2}>
            <Button
              variant="danger-light"
              startIcon={<Trash />}
              loading={deleting}
              onClick={handleDelete}
            >
              Delete key
            </Button>
            <Button
              variant="tertiary"
              startIcon={<Download />}
              onClick={() => settings.key && downloadKeyFile(settings.key)}
            >
              Download {settings.key}.txt
            </Button>
          </Flex>
        ) : (
          <>
            <Box paddingBottom={4}>
              <Field.Root
                name="useOwnKey"
                hint="Provide your own key instead of generating a random one."
              >
                <Field.Label>Use my own key</Field.Label>
                <Toggle
                  onLabel="On"
                  offLabel="Off"
                  checked={useOwnKey}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setUseOwnKey(e.target.checked)
                  }
                />
                <Field.Hint />
              </Field.Root>
            </Box>

            {useOwnKey && (
              <Box paddingBottom={4}>
                <Field.Root name="customKey" hint="8–128 characters: letters, digits, or hyphens.">
                  <Field.Label>Custom key</Field.Label>
                  <TextInput
                    placeholder="your-indexnow-key"
                    value={customKey}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setCustomKey(e.target.value)
                    }
                  />
                  <Field.Hint />
                </Field.Root>
              </Box>
            )}

            <Button
              variant="secondary"
              startIcon={<Key />}
              loading={generating}
              disabled={useOwnKey && !customKey.trim()}
              onClick={handleGenerate}
            >
              {useOwnKey ? 'Save key' : 'Generate key'}
            </Button>
          </>
        )}
        {keyFileUrl && (
          <Box paddingTop={2}>
            <Typography variant="pi" textColor="neutral600">
              Deploy the file so it is reachable at: {keyFileUrl}
            </Typography>
          </Box>
        )}
      </Box>

      <Flex direction="column" alignItems="stretch" gap={4}>
        <Field.Root name="siteBaseUrl" hint="Public site origin, no trailing slash (e.g. https://www.example.com)">
          <Field.Label>Site base URL</Field.Label>
          <TextInput
            placeholder="https://www.example.com"
            value={settings.siteBaseUrl}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              patch('siteBaseUrl', e.target.value)
            }
          />
          <Field.Hint />
        </Field.Root>

        <Field.Root name="endpoint" hint="IndexNow endpoint that fans out to all participants">
          <Field.Label>Endpoint</Field.Label>
          <TextInput
            placeholder="https://api.indexnow.org/indexnow"
            value={settings.endpoint}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => patch('endpoint', e.target.value)}
          />
          <Field.Hint />
        </Field.Root>

        <Field.Root
          name="keyLocation"
          hint="Only if the key file is NOT at the site root. Authorizes URLs under this path's directory."
        >
          <Field.Label>Key location (optional)</Field.Label>
          <TextInput
            placeholder="https://www.example.com/keys/{key}.txt"
            value={settings.keyLocation ?? ''}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              patch('keyLocation', e.target.value || null)
            }
          />
          <Field.Hint />
        </Field.Root>

        <Field.Root name="autoPingOnPublish" hint="Ping IndexNow automatically whenever a mapped entry is published">
          <Field.Label>Auto-ping on publish</Field.Label>
          <Toggle
            onLabel="On"
            offLabel="Off"
            checked={settings.autoPingOnPublish}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              patch('autoPingOnPublish', e.target.checked)
            }
          />
          <Field.Hint />
        </Field.Root>

        <Box>
          <Button loading={saving} onClick={handleSave}>
            Save settings
          </Button>
        </Box>
      </Flex>
    </Flex>
  );
};

export { SetupTab };
