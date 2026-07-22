import { Combobox, ComboboxOption } from '@strapi/design-system';

import type { ContentTypeInfo } from '../types';

type Props = {
  contentTypes: ContentTypeInfo[];
  value: string;
  onChange: (ct: ContentTypeInfo) => void;
  hasError?: boolean;
};

const ContentTypeSelect = ({ contentTypes, value, onChange, hasError }: Props) => (
  <Combobox
    placeholder="Select a content type"
    value={value || undefined}
    hasError={hasError}
    onChange={(uid?: string) => {
      const picked = contentTypes.find((ct) => ct.uid === uid);
      if (picked) onChange(picked);
    }}
  >
    {contentTypes.map((ct) => (
      <ComboboxOption key={ct.uid} value={ct.uid}>
        {ct.displayName} · {ct.kind === 'singleType' ? 'Single' : 'Collection'}
      </ComboboxOption>
    ))}
  </Combobox>
);

export { ContentTypeSelect };
