import { useMemo, useState, type ReactElement } from 'react';
import type { FabricCategory } from '../../../domain/entities/laundryTypes';
import { filterFabricCareGuide } from '../../../domain/services/iso3758CareCatalog';
import { ID_COPY } from '../../../application/copy/idCopy';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Iso3758SymbolIcon } from '../../components/icons/Iso3758Icons';
import { ArrowRightIcon } from '../../components/icons/UiIcons';

export interface Iso3758CareGuideSectionProps {
  readonly onSelectRecommendedService: (params: {
    serviceId: string;
    fabricName: string;
    serviceLabel: string;
  }) => void;
}

const CATEGORY_FILTERS: readonly { readonly id: FabricCategory | 'all'; readonly label: string }[] =
  [
    { id: 'all', label: 'Semua Bahan' },
    { id: 'harian', label: 'Pakaian Harian' },
    { id: 'halus', label: 'Serat Halus' },
    { id: 'khusus', label: 'Item Khusus' },
  ];

export function Iso3758CareGuideSection({
  onSelectRecommendedService,
}: Iso3758CareGuideSectionProps): ReactElement {
  const [selectedCategory, setSelectedCategory] = useState<FabricCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredGuides = useMemo(
    () => filterFabricCareGuide({ category: selectedCategory, query: searchQuery }),
    [selectedCategory, searchQuery],
  );

  return (
    <section
      id="panduan-iso"
      aria-labelledby="care-guide-heading"
      className="no-print scroll-mt-24 border-t border-[#DCE4EE] py-10 sm:py-12"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="care-guide-heading"
            className="text-2xl font-semibold tracking-tight text-[#0F172A]"
          >
            {ID_COPY.careGuide.sectionTitle}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#475569]">
            {ID_COPY.careGuide.sectionDescription}
          </p>
        </div>

        <div className="w-full max-w-xs">
          <label htmlFor="iso-fabric-search" className="sr-only">
            Cari panduan bahan kain ISO 3758
          </label>
          <input
            id="iso-fabric-search"
            type="search"
            value={searchQuery}
            placeholder={ID_COPY.careGuide.searchPlaceholder}
            onChange={(event) => {
              setSearchQuery(event.target.value);
            }}
            className="block w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] hover:border-[#94A3B8] focus:border-[#0369A1]"
          />
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter kategori bahan kain"
        className="mb-6 flex flex-wrap items-center gap-2"
      >
        {CATEGORY_FILTERS.map((category) => {
          const isActive = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setSelectedCategory(category.id);
              }}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-[#0369A1] bg-[#0369A1] text-white'
                  : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#94A3B8] hover:bg-[#F8FAFC]'
              }`}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {filteredGuides.length === 0 ? (
        <Card tone="subtle" className="text-center">
          <p className="text-base font-semibold text-[#0F172A]">
            {ID_COPY.careGuide.emptyFilterTitle}
          </p>
          <p className="mt-1.5 text-sm text-[#475569]">
            {ID_COPY.careGuide.emptyFilterDescription}
          </p>
          <div className="mt-4">
            <Button
              variant="secondary"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
            >
              Tampilkan Semua Bahan
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredGuides.map((guide) => (
            <Card key={guide.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold text-[#0F172A]">{guide.fabricName}</h3>
                  <Badge variant="neutral">{guide.categoryLabel}</Badge>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">{guide.summary}</p>

                {/* ISO 3758 4-Symbol Grid */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {guide.symbols.map((symbol) => (
                    <div
                      key={`${guide.id}-${symbol.code}`}
                      className="rounded-lg border border-[#DCE4EE] bg-[#F8FAFC] p-2.5"
                    >
                      <div className="flex items-center gap-2 text-[#0F172A]">
                        <Iso3758SymbolIcon code={symbol.code} className="h-7 w-7 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
                            {symbol.categoryLabel}
                          </p>
                          <p className="text-xs font-semibold leading-snug text-[#0F172A]">
                            {symbol.label}
                          </p>
                        </div>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-snug text-[#475569]">
                        {symbol.meaning}
                      </p>
                    </div>
                  ))}
                </div>

                <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-[#334155]">
                  {guide.careTips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0369A1]"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-[#DCE4EE] pt-4">
                <p className="mb-2.5 text-xs text-[#475569]">
                  Layanan disarankan:{' '}
                  <strong className="text-[#0F172A]">{guide.recommendedServiceLabel}</strong>
                </p>
                <Button
                  variant="subtle"
                  size="sm"
                  fullWidth
                  onClick={() => {
                    onSelectRecommendedService({
                      serviceId: guide.recommendedServiceId,
                      fabricName: guide.fabricName,
                      serviceLabel: guide.recommendedServiceLabel,
                    });
                  }}
                >
                  <span>{ID_COPY.careGuide.useRecommendedCta}</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
