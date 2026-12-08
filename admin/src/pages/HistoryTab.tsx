import { Fragment, useEffect, useRef, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  EmptyStateLayout,
  Flex,
  IconButton,
  Loader,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Typography,
} from '@strapi/design-system';
import { ChevronDown, ChevronRight, Trash } from '@strapi/icons';
import { Pagination, useNotification, useQueryParams } from '@strapi/strapi/admin';

import { useIndexNowApi } from '../api/useIndexNowApi';
import type { HistoryEntry } from '../types';

const DEFAULT_PAGE_SIZE = 25;

const formatResponse = (entry: HistoryEntry): string => {
  const { response } = entry;
  if (response.error) return `Error: ${response.error}`;
  if (entry.type === 'single') return `HTTP ${response.status ?? '—'}`;
  const batches = response.batches ?? [];
  const statuses = batches.map((b) => `${b.host} → ${b.status} (${b.count})`).join(', ');
  return statuses || `${response.submitted ?? 0} URL(s)`;
};

const ContentCell = ({ urls }: { urls: string[] }) => {
  if (urls.length === 0) return <Typography textColor="neutral500">—</Typography>;
  if (urls.length === 1) {
    return (
      <Typography variant="pi" title={urls[0]}>
        {urls[0]}
      </Typography>
    );
  }
  return (
    <Typography variant="pi" fontWeight="bold">
      {urls.length} URLs
    </Typography>
  );
};

const HistoryTab = () => {
  const { toggleNotification } = useNotification();
  const api = useIndexNowApi();

  // Page and page size live in the URL, set by Strapi's Pagination below. Other params
  // (the active tab) are kept when writing them back.
  const [{ query }, setQuery] = useQueryParams<{ page?: string; pageSize?: string }>();
  const page = Number(query.page) || 1;
  const pageSize = Number(query.pageSize) || DEFAULT_PAGE_SIZE;

  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [pageCount, setPageCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  // Only the latest request may update the table: an older, slower response is dropped.
  const latestRequest = useRef(0);

  const toggleExpanded = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  useEffect(() => {
    const requestId = ++latestRequest.current;
    api
      .getHistory(page, pageSize)
      .then((result) => {
        if (requestId !== latestRequest.current) return;
        setEntries(result.data);
        setPageCount(result.meta.pagination.pageCount);
        setTotal(result.meta.pagination.total);
        // The current page may have emptied (e.g. history cleared elsewhere): go to the last page with rows.
        const lastPage = result.meta.pagination.pageCount;
        if (lastPage > 0 && page > lastPage) {
          setQuery({ ...query, page: String(lastPage) });
        }
      })
      .catch(() => toggleNotification({ type: 'danger', message: 'Failed to load history' }))
      .finally(() => setLoading(false));
    // query/setQuery/toggleNotification are stable enough here: refetch only on page or size change.
  }, [api, page, pageSize]);

  // Expanded rows belong to a page: reset them when the page or page size changes.
  useEffect(() => {
    setExpanded(new Set());
  }, [page, pageSize]);

  const handleClear = async () => {
    setClearing(true);
    try {
      await api.clearHistory();
      setEntries([]);
      setPageCount(0);
      setTotal(0);
      setExpanded(new Set());
      // Back to page 1 with the default page size; other params (the active tab) stay.
      const next = { ...query } as Record<string, string | undefined>;
      delete next.page;
      delete next.pageSize;
      setQuery(next);
      toggleNotification({ type: 'success', message: 'History cleared' });
    } catch {
      toggleNotification({ type: 'danger', message: 'Failed to clear history' });
    } finally {
      setClearing(false);
    }
  };

  if (loading) {
    return (
      <Flex justifyContent="center" padding={8}>
        <Loader>Loading…</Loader>
      </Flex>
    );
  }

  if (total === 0) {
    return (
      <Box paddingTop={4}>
        <EmptyStateLayout content="No submissions yet. Reindexing or publishing mapped content will appear here." />
      </Box>
    );
  }

  return (
    <Flex direction="column" alignItems="stretch" gap={4}>
      <Flex justifyContent="space-between" alignItems="center">
        <Typography variant="pi" textColor="neutral600">
          Every IndexNow submission (manual reindex or publish auto-ping), newest first.
        </Typography>
        <Button
          variant="danger-light"
          startIcon={<Trash />}
          loading={clearing}
          onClick={handleClear}
        >
          Clear history
        </Button>
      </Flex>

      <Table colCount={5} rowCount={entries.length}>
        <Thead>
          <Tr>
            <Th>
              <span aria-hidden style={{ width: 32, display: 'inline-block' }} />
            </Th>
            <Th>
              <Typography variant="sigma">Date</Typography>
            </Th>
            <Th>
              <Typography variant="sigma">Type</Typography>
            </Th>
            <Th>
              <Typography variant="sigma">Content</Typography>
            </Th>
            <Th>
              <Typography variant="sigma">Response</Typography>
            </Th>
          </Tr>
        </Thead>
        <Tbody>
          {entries.map((entry) => {
            const isOpen = expanded.has(entry.id);
            const hasDetails = entry.urls.length > 0;
            return (
              <Fragment key={entry.id}>
                <Tr>
                  <Td>
                    {hasDetails && (
                      <IconButton
                        label={isOpen ? 'Hide URLs' : 'Show URLs'}
                        variant="ghost"
                        onClick={() => toggleExpanded(entry.id)}
                      >
                        {isOpen ? <ChevronDown /> : <ChevronRight />}
                      </IconButton>
                    )}
                  </Td>
                  <Td>
                    <Typography variant="pi">{new Date(entry.date).toLocaleString()}</Typography>
                  </Td>
                  <Td>
                    <Badge>{entry.type}</Badge>
                  </Td>
                  <Td>
                    <ContentCell urls={entry.urls} />
                  </Td>
                  <Td>
                    <Typography variant="pi">{formatResponse(entry)}</Typography>
                  </Td>
                </Tr>
                {isOpen && hasDetails && (
                  <Tr>
                    <Td colSpan={5}>
                      <Box paddingLeft={2} paddingTop={2} paddingBottom={2}>
                        <Flex direction="column" alignItems="stretch" gap={1}>
                          <Typography variant="pi" fontWeight="bold" textColor="neutral600">
                            {entry.urls.length} URL{entry.urls.length === 1 ? '' : 's'} submitted
                          </Typography>
                          {entry.urls.map((url, i) => (
                            <Typography key={`${url}-${i}`} variant="pi" textColor="neutral700">
                              {url}
                            </Typography>
                          ))}
                        </Flex>
                      </Box>
                    </Td>
                  </Tr>
                )}
              </Fragment>
            );
          })}
        </Tbody>
      </Table>

      <Box paddingTop={4}>
        <Pagination.Root pageCount={pageCount} total={total} defaultPageSize={DEFAULT_PAGE_SIZE}>
          <Pagination.PageSize options={['10', '25', '50', '100']} />
          <Pagination.Links />
        </Pagination.Root>
      </Box>
    </Flex>
  );
};

export { HistoryTab };
