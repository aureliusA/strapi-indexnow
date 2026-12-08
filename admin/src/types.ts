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

export type ContentTypeInfo = {
  uid: string;
  kind: 'collectionType' | 'singleType';
  displayName: string;
  attributes: string[];
};

export type GenerateKeyResult = {
  key: string;
  fileName: string;
  fileUrlHint: string | null;
};

export type PreviewResult = {
  urls: string[];
  total: number;
  sampled: number;
  skipped: number;
  baseUrlSet: boolean;
};

export type ReindexResult = {
  submitted: number;
  skipped: number;
  batches: { host: string; count: number; status: number }[];
};

export type MappingError = { id: string; message: string };

export type Pagination = {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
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

export type HistoryPage = {
  data: HistoryEntry[];
  meta: { pagination: Pagination };
};
