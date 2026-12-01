import { Link } from '@/core/i18n/navigation';
import { SmartIcon } from '@/shared/blocks/common/smart-icon';
import { Tabs } from '@/shared/blocks/common/tabs';
import { Button } from '@/shared/components/ui/button';
import {
  Button as ButtonType,
  Filter as FilterType,
  Search as SearchType,
  Tab,
} from '@/shared/types/blocks/common';

import { Filter } from './filter';
import { Search } from './search';

export function MainHeader({
  title,
  description,
  tabs,
  filters,
  search,
  actions,
}: {
  title?: string;
  description?: string;
  tabs?: Tab[];
  filters?: FilterType[];
  search?: SearchType;
  actions?: ButtonType[];
}) {
  return (
    <div className="flex flex-col" data-slot="dashboard-main-header">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3" data-slot="dashboard-title-row">
        <div className="flex flex-col gap-2">
          {title && <h1 className="text-2xl font-bold tracking-tight">{title}</h1>}
          {description && <p className="text-muted-foreground">{description}</p>}
        </div>
        {actions?.length ? (
          <div className="flex flex-wrap items-center gap-2">
            {actions.map((action, idx) => (
              <Button
                key={idx}
                asChild={!!action.url}
                onClick={action.onClick}
                variant={action.variant || 'default'}
                size={action.size || 'sm'}
              >
                {action.url ? (
                  <Link href={action.url} target={action.target || '_self'}>
                    {action.icon && <SmartIcon name={action.icon as string} />}
                    {action.title}
                  </Link>
                ) : (
                  <>{action.icon && <SmartIcon name={action.icon as string} />}{action.title}</>
                )}
              </Button>
            ))}
          </div>
        ) : null}
      </div>
      {tabs && tabs.length > 0 ? <Tabs tabs={tabs} /> : null}
      {(search || filters) && (
        <div data-slot="dashboard-toolbar" className="mb-6 flex flex-wrap justify-start gap-2">
          {search && <Search search={search} />}
          {filters && filters.length > 0
            ? filters.map((filter) => (
                <Filter key={filter.name} filter={filter} />
              ))
            : null}
        </div>
      )}
    </div>
  );
}
