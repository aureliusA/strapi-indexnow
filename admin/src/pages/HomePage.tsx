import { useState } from 'react';
import { Box, Button, Tabs } from '@strapi/design-system';
import { ArrowClockwise } from '@strapi/icons';
import { Layouts, Page, useNotification } from '@strapi/strapi/admin';
import { useIntl } from 'react-intl';
import { useSearchParams } from 'react-router-dom';

import { SetupTab } from './SetupTab';
import { RoutesTab } from './RoutesTab';
import { HistoryTab } from './HistoryTab';
import { useIndexNowApi } from '../api/useIndexNowApi';
import { getTranslation } from '../utils/getTranslation';

const TABS = ['setup', 'routes', 'history'] as const;
const DEFAULT_TAB = 'setup';

const HomePage = () => {
  const { formatMessage } = useIntl();
  const { toggleNotification } = useNotification();
  const api = useIndexNowApi();
  const [reindexing, setReindexing] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const activeTab = TABS.includes(tabParam as (typeof TABS)[number]) ? tabParam! : DEFAULT_TAB;

  const handleTabChange = (value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('tab', value);
        return next;
      },
      { replace: true },
    );
  };

  const handleReindex = async () => {
    setReindexing(true);
    try {
      const result = await api.reindex();
      toggleNotification({
        type: 'success',
        message: `Submitted ${result.submitted} URL(s) in ${result.batches.length} batch(es)${
          result.skipped ? `, skipped ${result.skipped}` : ''
        }.`,
      });
    } catch {
      toggleNotification({
        type: 'danger',
        message: 'Reindex failed. Make sure a key and site base URL are set.',
      });
    } finally {
      setReindexing(false);
    }
  };

  return (
    <Page.Main>
      <Layouts.Header
        title={formatMessage({ id: getTranslation('plugin.name'), defaultMessage: 'IndexNow' })}
        subtitle={formatMessage({
          id: getTranslation('plugin.subtitle'),
          defaultMessage: 'Notify search engines when your content is published',
        })}
        primaryAction={
          <Button startIcon={<ArrowClockwise />} loading={reindexing} onClick={handleReindex}>
            {formatMessage({ id: getTranslation('reindex.button'), defaultMessage: 'Reindex all' })}
          </Button>
        }
      />
      <Layouts.Content>
        <Box paddingLeft={10} paddingRight={10}>
          <Tabs.Root value={activeTab} onValueChange={handleTabChange}>
            <Tabs.List aria-label="IndexNow settings">
              <Tabs.Trigger value="setup">
                {formatMessage({ id: getTranslation('tabs.setup'), defaultMessage: 'Setup' })}
              </Tabs.Trigger>
              <Tabs.Trigger value="routes">
                {formatMessage({ id: getTranslation('tabs.routes'), defaultMessage: 'Routes' })}
              </Tabs.Trigger>
              <Tabs.Trigger value="history">
                {formatMessage({ id: getTranslation('tabs.history'), defaultMessage: 'History' })}
              </Tabs.Trigger>
            </Tabs.List>
            <Box paddingTop={6}>
              <Tabs.Content value="setup">
                <SetupTab />
              </Tabs.Content>
              <Tabs.Content value="routes">
                <RoutesTab />
              </Tabs.Content>
              <Tabs.Content value="history">
                <HistoryTab />
              </Tabs.Content>
            </Box>
          </Tabs.Root>
        </Box>
      </Layouts.Content>
    </Page.Main>
  );
};

export { HomePage };
