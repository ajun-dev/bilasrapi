import type { ReactElement } from 'react';
import {
  ADDON_ID_HYPOALLERGENIC,
  ADDON_ID_STAIN_REMOVAL,
  MAX_KILOAN_HALF_KG_UNITS,
  MAX_SATUAN_ITEM_QUANTITY,
  MAX_STAIN_REMOVAL_ITEMS,
  MIN_KILOAN_HALF_KG_UNITS,
  PICKUP_SLOTS,
} from '../../../domain/constants/laundryConstants';
import type {
  PickupSlotId,
  ProblemDetails,
  ServiceCatalog,
} from '../../../domain/entities/laundryTypes';
import {
  computeEstimatedCompletion,
  formatHalfKilogramWeight,
} from '../../../domain/services/laundryEstimator';
import { mapProblemDetailsToUserMessage } from '../../../infrastructure/api/problemDetails';
import { ID_COPY } from '../../../application/copy/idCopy';
import type { UseLaundryEstimatorResult } from '../../../application/hooks/useLaundryEstimator';
import { formatIdr, formatWibDateTime } from '../../../application/utils/formatters';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import {
  ArrowRightIcon,
  ClockIcon,
  InfoIcon,
  MinusIcon,
  PlusIcon,
  TruckIcon,
} from '../../components/icons/UiIcons';

export interface ServiceEstimatorSectionProps {
  readonly status: 'loading' | 'ready';
  readonly catalog: ServiceCatalog | null;
  readonly catalogSource: 'remote' | 'fallback' | null;
  readonly catalogProblem: ProblemDetails | null;
  readonly onReloadCatalog: () => void;
  readonly estimator: UseLaundryEstimatorResult;
  readonly pickupDateIso: string;
  readonly pickupSlot: PickupSlotId;
  readonly recommendedNotice: string | null;
  readonly onProceedToBooking: () => void;
}

const WEIGHT_PRESETS: readonly { readonly halfKgUnits: number; readonly label: string }[] = [
  { halfKgUnits: 4, label: '2,0 kg' },
  { halfKgUnits: 10, label: '5,0 kg' },
  { halfKgUnits: 20, label: '10,0 kg' },
];

function EstimatorLoadingSkeleton(): ReactElement {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat katalog layanan BilasRapi"
      className="grid gap-6 lg:grid-cols-12"
    >
      <div className="space-y-4 lg:col-span-8">
        <div className="grid gap-3 sm:grid-cols-2">
          {[1, 2, 3, 4].map((key) => (
            <div
              key={key}
              className="h-32 animate-pulse rounded-xl border border-[#DCE4EE] bg-white p-5"
            />
          ))}
        </div>
        <div className="h-44 animate-pulse rounded-xl border border-[#DCE4EE] bg-white p-5" />
      </div>
      <div className="lg:col-span-4">
        <div className="h-80 animate-pulse rounded-xl border border-[#DCE4EE] bg-white p-6" />
      </div>
    </div>
  );
}

export function ServiceEstimatorSection({
  status,
  catalog,
  catalogSource,
  catalogProblem,
  onReloadCatalog,
  estimator,
  pickupDateIso,
  pickupSlot,
  recommendedNotice,
  onProceedToBooking,
}: ServiceEstimatorSectionProps): ReactElement {
  const { input, estimate } = estimator;

  const kiloanServices = catalog?.services.filter((service) => service.category === 'kiloan') ?? [];
  const satuanServices = catalog?.services.filter((service) => service.category === 'satuan') ?? [];
  const fragranceAddOn = catalog?.addOns.find((addOn) => addOn.id === ADDON_ID_HYPOALLERGENIC);
  const stainAddOn = catalog?.addOns.find((addOn) => addOn.id === ADDON_ID_STAIN_REMOVAL);

  const selectedSlotMeta = PICKUP_SLOTS.find((slot) => slot.id === pickupSlot) ?? PICKUP_SLOTS[0];
  const estimatedCompletionIso =
    estimate !== null
      ? computeEstimatedCompletion({
          pickupDateIso,
          pickupSlot,
          turnaroundHours: estimate.maxTurnaroundHours,
        })
      : null;

  return (
    <section
      id="kalkulator"
      aria-labelledby="estimator-heading"
      className="no-print scroll-mt-24 py-10 sm:py-12"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="estimator-heading"
            className="text-2xl font-semibold tracking-tight text-[#0F172A]"
          >
            {ID_COPY.estimator.sectionTitle}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#475569]">
            {ID_COPY.estimator.sectionDescription}
          </p>
        </div>
        {catalog !== null ? (
          <Badge variant="neutral">
            Katalog v{catalog.version} ·{' '}
            {catalogSource === 'fallback' ? 'Mode Cadangan Luring' : 'Tersinkronisasi'}
          </Badge>
        ) : null}
      </div>

      {catalogSource === 'fallback' && catalogProblem !== null ? (
        <div
          role="status"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm text-[#92400E]"
        >
          <div className="flex items-start gap-2.5">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{mapProblemDetailsToUserMessage(catalogProblem)}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={onReloadCatalog}>
            Coba Muat Ulang
          </Button>
        </div>
      ) : null}

      {recommendedNotice !== null ? (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 flex items-center gap-2.5 rounded-xl border border-[#BAE6FD] bg-[#E0F2FE] px-4 py-3 text-sm font-medium text-[#075985]"
        >
          <InfoIcon className="h-4 w-4 shrink-0" />
          <p>{recommendedNotice}</p>
        </div>
      ) : null}

      {status === 'loading' || catalog === null || estimate === null ? (
        <EstimatorLoadingSkeleton />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-8">
            {/* Kiloan Service Selection */}
            <Card>
              <fieldset>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <legend className="text-base font-semibold text-[#0F172A]">
                    1. {ID_COPY.estimator.kiloanTabTitle}
                  </legend>
                  {input.kiloanServiceId !== null ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        estimator.selectKiloanService(null);
                      }}
                    >
                      Nonaktifkan Kiloan
                    </Button>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-[#475569]">
                  Pilih satu paket kiloan lalu atur berat cucian dalam kelipatan 0,5 kg.
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {kiloanServices.map((service) => {
                    const isSelected = input.kiloanServiceId === service.id;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          estimator.selectKiloanService(isSelected ? null : service.id);
                        }}
                        className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                          isSelected
                            ? 'border-[#0369A1] bg-[#F0F9FF] ring-1 ring-[#0369A1]'
                            : 'border-[#DCE4EE] bg-white hover:border-[#94A3B8] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <span className="text-sm font-semibold text-[#0F172A]">
                              {service.name}
                            </span>
                            {service.badge !== undefined ? (
                              <Badge variant={isSelected ? 'cerulean' : 'neutral'}>
                                {service.badge}
                              </Badge>
                            ) : null}
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                            {service.description}
                          </p>
                        </div>
                        <div className="mt-3.5 flex items-center justify-between border-t border-[#E2E8F0] pt-2.5 text-xs">
                          <span className="font-semibold text-[#0369A1] tabular-nums">
                            {formatIdr(service.unitPriceIdr)} / {service.unitLabel}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#475569] tabular-nums">
                            <ClockIcon className="h-3.5 w-3.5" />
                            {service.turnaroundHours} jam
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Weight Estimator */}
              <div className="mt-5 rounded-xl border border-[#DCE4EE] bg-[#F8FAFC] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <label
                      htmlFor="kiloan-weight-slider"
                      className="text-sm font-semibold text-[#0F172A]"
                    >
                      {ID_COPY.estimator.weightLabel}
                    </label>
                    <p className="text-xs text-[#475569]">{ID_COPY.estimator.weightRangeHint}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-label="Kurangi berat 0,5 kg"
                      disabled={
                        input.kiloanServiceId === null ||
                        input.kiloanHalfKgUnits <= MIN_KILOAN_HALF_KG_UNITS
                      }
                      onClick={() => {
                        estimator.stepKiloanHalfKgUnits(-1);
                      }}
                    >
                      <MinusIcon className="h-3.5 w-3.5" />
                      <span>0,5 kg</span>
                    </Button>
                    <output
                      htmlFor="kiloan-weight-slider"
                      className="min-w-[82px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-center text-sm font-semibold text-[#0F172A] tabular-nums"
                    >
                      {input.kiloanServiceId !== null
                        ? formatHalfKilogramWeight(input.kiloanHalfKgUnits)
                        : '0,0 kg'}
                    </output>
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-label="Tambah berat 0,5 kg"
                      disabled={
                        input.kiloanServiceId === null ||
                        input.kiloanHalfKgUnits >= MAX_KILOAN_HALF_KG_UNITS
                      }
                      onClick={() => {
                        estimator.stepKiloanHalfKgUnits(1);
                      }}
                    >
                      <PlusIcon className="h-3.5 w-3.5" />
                      <span>0,5 kg</span>
                    </Button>
                  </div>
                </div>

                <div className="mt-4">
                  <input
                    id="kiloan-weight-slider"
                    type="range"
                    min={MIN_KILOAN_HALF_KG_UNITS}
                    max={MAX_KILOAN_HALF_KG_UNITS}
                    step={1}
                    disabled={input.kiloanServiceId === null}
                    value={
                      input.kiloanServiceId !== null
                        ? input.kiloanHalfKgUnits
                        : MIN_KILOAN_HALF_KG_UNITS
                    }
                    aria-valuetext={
                      input.kiloanServiceId !== null
                        ? formatHalfKilogramWeight(input.kiloanHalfKgUnits)
                        : 'Layanan kiloan tidak aktif'
                    }
                    onChange={(event) => {
                      estimator.setKiloanHalfKgUnits(Number.parseInt(event.target.value, 10));
                    }}
                    className="h-2 w-full cursor-pointer accent-[#0369A1] disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                    <span className="tabular-nums">Min. 1,0 kg</span>
                    <div className="flex items-center gap-1.5">
                      {WEIGHT_PRESETS.map((preset) => (
                        <button
                          key={preset.halfKgUnits}
                          type="button"
                          disabled={input.kiloanServiceId === null}
                          onClick={() => {
                            estimator.setKiloanHalfKgUnits(preset.halfKgUnits);
                          }}
                          className="cursor-pointer rounded-md border border-[#CBD5E1] bg-white px-2 py-0.5 text-xs font-medium text-[#334155] hover:border-[#0369A1] hover:text-[#0369A1] disabled:cursor-not-allowed disabled:opacity-50 tabular-nums"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                    <span className="tabular-nums">Maks. 30,0 kg</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Satuan Items */}
            <Card>
              <h3 className="text-base font-semibold text-[#0F172A]">
                2. {ID_COPY.estimator.satuanTabTitle}
              </h3>
              <p className="mt-1 text-xs text-[#475569]">
                Perawatan terpisah untuk item berukuran besar, serat halus, atau sepatu harian.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {satuanServices.map((service) => {
                  const quantity = input.satuanQuantities[service.id] ?? 0;
                  const isActive = quantity > 0;
                  return (
                    <div
                      key={service.id}
                      className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                        isActive ? 'border-[#0369A1] bg-[#F0F9FF]/60' : 'border-[#DCE4EE] bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-semibold text-[#0F172A]">{service.name}</h4>
                          <span className="shrink-0 text-xs font-semibold text-[#0369A1] tabular-nums">
                            {formatIdr(service.unitPriceIdr)} / {service.unitLabel}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                          {service.description}
                        </p>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                        <span className="inline-flex items-center gap-1 text-xs text-[#475569] tabular-nums">
                          <ClockIcon className="h-3.5 w-3.5" />
                          {service.turnaroundHours} jam
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            aria-label={`Kurangi jumlah ${service.name}`}
                            disabled={quantity <= 0}
                            onClick={() => {
                              estimator.stepSatuanQuantity(service.id, -1);
                            }}
                          >
                            <MinusIcon className="h-3.5 w-3.5" />
                          </Button>
                          <span
                            aria-label={`Jumlah ${service.name}`}
                            className="min-w-[28px] text-center text-sm font-semibold text-[#0F172A] tabular-nums"
                          >
                            {quantity}
                          </span>
                          <Button
                            variant="secondary"
                            size="sm"
                            aria-label={`Tambah jumlah ${service.name}`}
                            disabled={quantity >= MAX_SATUAN_ITEM_QUANTITY}
                            onClick={() => {
                              estimator.stepSatuanQuantity(service.id, 1);
                            }}
                          >
                            <PlusIcon className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Optional Add-Ons & Courier */}
            <Card>
              <h3 className="text-base font-semibold text-[#0F172A]">
                3. {ID_COPY.estimator.addOnsTitle}
              </h3>

              <div className="mt-4 space-y-3">
                {fragranceAddOn !== undefined ? (
                  <label
                    htmlFor="addon-hypoallergenic"
                    className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-4 transition-colors ${
                      input.enableHypoallergenicFragrance && input.kiloanServiceId !== null
                        ? 'border-[#0369A1] bg-[#F0F9FF]/60'
                        : 'border-[#DCE4EE] bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        id="addon-hypoallergenic"
                        type="checkbox"
                        checked={input.enableHypoallergenicFragrance}
                        disabled={input.kiloanServiceId === null}
                        onChange={(event) => {
                          estimator.setEnableHypoallergenicFragrance(event.target.checked);
                        }}
                        className="mt-1 h-4 w-4 rounded border-[#94A3B8] accent-[#0369A1]"
                      />
                      <div>
                        <span className="block text-sm font-semibold text-[#0F172A]">
                          {fragranceAddOn.name}
                        </span>
                        <span className="mt-0.5 block text-xs text-[#475569]">
                          {fragranceAddOn.description}
                          {input.kiloanServiceId === null
                            ? ' (Aktifkan layanan kiloan untuk memakai opsi ini.)'
                            : ''}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[#0369A1] tabular-nums">
                      +{formatIdr(fragranceAddOn.unitPriceIdr)}/kg
                    </span>
                  </label>
                ) : null}

                {stainAddOn !== undefined ? (
                  <div
                    className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 transition-colors ${
                      input.stainRemovalItemCount > 0
                        ? 'border-[#0369A1] bg-[#F0F9FF]/60'
                        : 'border-[#DCE4EE] bg-white'
                    }`}
                  >
                    <div className="max-w-md">
                      <p className="text-sm font-semibold text-[#0F172A]">{stainAddOn.name}</p>
                      <p className="mt-0.5 text-xs text-[#475569]">{stainAddOn.description}</p>
                      <p className="mt-1 text-xs font-semibold text-[#0369A1] tabular-nums">
                        +{formatIdr(stainAddOn.unitPriceIdr)} / item
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        aria-label="Kurangi jumlah item penghilang noda"
                        disabled={input.stainRemovalItemCount <= 0}
                        onClick={() => {
                          estimator.setStainRemovalItemCount(input.stainRemovalItemCount - 1);
                        }}
                      >
                        <MinusIcon className="h-3.5 w-3.5" />
                      </Button>
                      <span
                        aria-label="Jumlah item penghilang noda"
                        className="min-w-[54px] text-center text-sm font-semibold text-[#0F172A] tabular-nums"
                      >
                        {input.stainRemovalItemCount} item
                      </span>
                      <Button
                        variant="secondary"
                        size="sm"
                        aria-label="Tambah jumlah item penghilang noda"
                        disabled={input.stainRemovalItemCount >= MAX_STAIN_REMOVAL_ITEMS}
                        onClick={() => {
                          estimator.setStainRemovalItemCount(input.stainRemovalItemCount + 1);
                        }}
                      >
                        <PlusIcon className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ) : null}

                <label
                  htmlFor="toggle-courier-delivery"
                  className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-4 transition-colors ${
                    input.includeCourierDelivery
                      ? 'border-[#0369A1] bg-[#F0F9FF]/60'
                      : 'border-[#DCE4EE] bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      id="toggle-courier-delivery"
                      type="checkbox"
                      checked={input.includeCourierDelivery}
                      onChange={(event) => {
                        estimator.setIncludeCourierDelivery(event.target.checked);
                      }}
                      className="mt-1 h-4 w-4 rounded border-[#94A3B8] accent-[#0369A1]"
                    />
                    <div>
                      <span className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                        <TruckIcon className="h-4 w-4 text-[#0369A1]" />
                        <span>{ID_COPY.estimator.deliveryToggleLabel}</span>
                      </span>
                      <span className="mt-0.5 block text-xs text-[#475569]">
                        Gratis untuk subtotal ≥ {formatIdr(catalog.deliveryPolicy.freeThresholdIdr)}
                        ; {formatIdr(catalog.deliveryPolicy.standardFeeIdr)} untuk subtotal di
                        bawahnya.
                      </span>
                    </div>
                  </div>
                  <Badge variant={estimate.isFreeDelivery ? 'emerald' : 'neutral'}>
                    {estimate.isFreeDelivery
                      ? 'Gratis'
                      : formatIdr(catalog.deliveryPolicy.standardFeeIdr)}
                  </Badge>
                </label>
              </div>
            </Card>
          </div>

          {/* Sticky Live Cost Breakdown Summary */}
          <aside
            aria-label="Ringkasan biaya estimasi"
            className="lg:sticky lg:top-20 lg:col-span-4"
          >
            <Card>
              <div className="flex items-center justify-between gap-2 border-b border-[#DCE4EE] pb-3.5">
                <h3 className="text-base font-semibold text-[#0F172A]">
                  {ID_COPY.estimator.summaryTitle}
                </h3>
                <Button variant="ghost" size="sm" onClick={estimator.resetEstimator}>
                  {ID_COPY.estimator.resetCta}
                </Button>
              </div>

              <div aria-live="polite" aria-atomic="false" className="mt-4">
                {!estimate.hasSelectedItems ? (
                  <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-5 text-center">
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {ID_COPY.estimator.emptySelectionTitle}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                      {ID_COPY.estimator.emptySelectionDescription}
                    </p>
                  </div>
                ) : (
                  <>
                    <ul className="divide-y divide-[#EDF2F7] text-sm">
                      {estimate.lineItems.map((item) => (
                        <li key={item.id} className="flex items-start justify-between gap-3 py-2.5">
                          <div>
                            <p className="font-medium text-[#0F172A]">{item.label}</p>
                            <p className="text-xs text-[#475569] tabular-nums">
                              {item.quantityLabel}
                            </p>
                          </div>
                          <span className="shrink-0 font-semibold text-[#0F172A] tabular-nums">
                            {formatIdr(item.lineTotalIdr)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <dl className="mt-4 space-y-2 border-t border-[#DCE4EE] pt-4 text-sm">
                      <div className="flex items-center justify-between text-[#475569]">
                        <dt>Subtotal Layanan</dt>
                        <dd className="font-medium text-[#0F172A] tabular-nums">
                          {formatIdr(estimate.subtotalIdr)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between text-[#475569]">
                        <dt>Antar-Jemput Kurir</dt>
                        <dd className="font-medium tabular-nums">
                          {!input.includeCourierDelivery ? (
                            <span className="text-[#475569]">Antar Mandiri (Rp0)</span>
                          ) : estimate.isFreeDelivery ? (
                            <span className="font-semibold text-[#047857]">Gratis</span>
                          ) : (
                            <span className="text-[#0F172A]">
                              {formatIdr(estimate.deliveryFeeIdr)}
                            </span>
                          )}
                        </dd>
                      </div>
                    </dl>

                    {estimate.remainingForFreeDeliveryIdr > 0 ? (
                      <p className="mt-3 rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-2 text-xs text-[#075985] tabular-nums">
                        Tambah {formatIdr(estimate.remainingForFreeDeliveryIdr)} lagi untuk
                        mendapatkan gratis ongkir kurir.
                      </p>
                    ) : estimate.isFreeDelivery ? (
                      <p className="mt-3 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs font-medium text-[#065F46]">
                        {ID_COPY.estimator.deliveryFreeBadge} aktif untuk pesanan ini.
                      </p>
                    ) : null}

                    <div className="mt-4 flex items-baseline justify-between border-t border-[#DCE4EE] pt-4">
                      <span className="text-sm font-semibold text-[#0F172A]">Total Estimasi</span>
                      <span className="text-2xl font-semibold tracking-tight text-[#0369A1] tabular-nums">
                        {formatIdr(estimate.totalIdr)}
                      </span>
                    </div>

                    {estimatedCompletionIso !== null ? (
                      <div className="mt-4 rounded-lg border border-[#DCE4EE] bg-[#F8FAFC] p-3.5 text-xs">
                        <p className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                          <ClockIcon className="h-4 w-4 text-[#0369A1]" />
                          <span>Estimasi Selesai ({estimate.maxTurnaroundHours} jam)</span>
                        </p>
                        <p className="mt-1 font-medium text-[#0369A1] tabular-nums">
                          {formatWibDateTime(estimatedCompletionIso)}
                        </p>
                        <p className="mt-1 text-[#475569]">
                          Dihitung dari akhir slot jemput {selectedSlotMeta.shortLabel}.
                        </p>
                      </div>
                    ) : null}

                    <div className="mt-5">
                      <Button variant="primary" size="lg" fullWidth onClick={onProceedToBooking}>
                        <span>{ID_COPY.estimator.proceedToBookingCta}</span>
                        <ArrowRightIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </Card>
          </aside>
        </div>
      )}
    </section>
  );
}
