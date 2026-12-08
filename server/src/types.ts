export type IndexNowSettings = {
  key: string | null;
  siteBaseUrl: string;
  endpoint: string;
  keyLocation: string | null;
  autoPingOnPublish: boolean;
};

export type RouteMapping = {
  id: string;
  uid: string;
  kind: 'collectionType' | 'singleType';
  routePattern: string;
  paramFields: string[];
  enabled: boolean;
};

export type Pagination = {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
};

export type HistoryPage = {
  data: HistoryEntry[];
  meta: { pagination: Pagination };
};

export type HistoryEntry = {
  id: string;
  date: string;
  type: 'single' | 'batch';
  urls: string[];
  response: {
    status?: number;
    submitted?: number;
    batches?: { host: string; count: number; status: number }[];
    error?: string;
  };
};
