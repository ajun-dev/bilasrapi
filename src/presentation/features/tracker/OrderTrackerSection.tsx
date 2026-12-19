import { useState, type ReactElement, type SyntheticEvent } from 'react';
import { PICKUP_SLOTS } from '../../../domain/constants/laundryConstants';
import type { LaundryOrder } from '../../../domain/entities/laundryTypes';
import {
  canAdvanceOrderStage,
  getNextOrderStage,
  getOrderStageMeta,
} from '../../../domain/services/orderStateMachine';
import { ID_COPY } from '../../../application/copy/idCopy';
import type { UseLaundryOrdersResult } from '../../../application/hooks/useLaundryOrders';
import {
  formatIdr,
  formatWibDateOnly,
  formatWibDateTime,
} from '../../../application/utils/formatters';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Stepper } from '../../components/ui/Stepper';
import { ArrowRightIcon, InfoIcon, PrinterIcon, SearchIcon } from '../../components/icons/UiIcons';

export interface OrderTrackerSectionProps {
  readonly ordersState: UseLaundryOrdersResult;
  readonly onOpenReceipt: (order: LaundryOrder) => void;
}

export function OrderTrackerSection({
  ordersState,
  onOpenReceipt,
}: OrderTrackerSectionProps): ReactElement {
  const {
    orders,
    selectedOrder,
    searchError,
    notFoundCode,
    storageWarning,
    statusAnnouncement,
    selectOrderById,
    searchByTrackingCode,
    clearSearch,
    advanceOrderById,
  } = ordersState;

  const [queryInput, setQueryInput] = useState(ordersState.searchQuery);

  const handleSearchSubmit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    searchByTrackingCode(queryInput);
  };

  const handleResetSearch = (): void => {
    setQueryInput('');
    clearSearch();
  };

  const nextStageId = selectedOrder !== null ? getNextOrderStage(selectedOrder.currentStage) : null;
  const nextStageMeta = nextStageId !== null ? getOrderStageMeta(nextStageId) : null;
  const selectedSlotLabel =
    selectedOrder !== null
      ? (PICKUP_SLOTS.find((slot) => slot.id === selectedOrder.pickupSlot)?.shortLabel ??
        selectedOrder.pickupSlot)
      : '';

  return (
    <section
      id="lacak"
      aria-labelledby="tracker-heading"
      className="no-print scroll-mt-24 border-t border-[#DCE4EE] py-10 sm:py-12"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="tracker-heading" className="text-2xl font-semibold tracking-tight text-[#0F172A]">
            {ID_COPY.tracker.sectionTitle}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#475569]">
            {ID_COPY.tracker.sectionDescription}
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          noValidate
          className="flex w-full max-w-md items-start gap-2"
        >
          <div className="flex-1">
            <label htmlFor="tracking-code-search" className="sr-only">
              Cari kode pelacakan cucian
            </label>
            <input
              id="tracking-code-search"
              type="search"
              value={queryInput}
              maxLength={20}
              placeholder={ID_COPY.tracker.searchPlaceholder}
              aria-invalid={searchError !== null}
              aria-describedby={searchError !== null ? 'tracking-search-error' : undefined}
              onChange={(event) => {
                setQueryInput(event.target.value);
              }}
              className={`block w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] tabular-nums ${
                searchError !== null
                  ? 'border-[#DC2626]'
                  : 'border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#0369A1]'
              }`}
            />
            {searchError !== null ? (
              <p
                id="tracking-search-error"
                role="alert"
                className="mt-1 text-xs font-medium text-[#B91C1C]"
              >
                {searchError}
              </p>
            ) : null}
          </div>
          <Button type="submit" variant="primary">
            <SearchIcon className="h-4 w-4" />
            <span>{ID_COPY.tracker.searchCta}</span>
          </Button>
        </form>
      </div>

      {/* Screen-reader and visual live announcement region for status changes */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {statusAnnouncement}
      </div>

      {storageWarning ? (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E]"
        >
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Penyimpanan lokal peramban sempat penuh atau tidak valid. Pesanan tetap aktif di sesi
            ini dengan data pemulihan bawaan.
          </p>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Active Orders List */}
        <Card className="lg:col-span-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#DCE4EE] pb-3">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              {ID_COPY.tracker.activeListTitle}
            </h3>
            <Badge variant="neutral">{orders.length} pesanan</Badge>
          </div>

          <ul className="mt-3 space-y-2.5">
            {orders.map((order) => {
              const stageMeta = getOrderStageMeta(order.currentStage);
              const isSelected = selectedOrder?.id === order.id;
              return (
                <li key={order.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setQueryInput('');
                      selectOrderById(order.id);
                    }}
                    className={`w-full cursor-pointer rounded-xl border p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#0369A1] bg-[#F0F9FF] ring-1 ring-[#0369A1]'
                        : 'border-[#DCE4EE] bg-white hover:border-[#94A3B8] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#0369A1] tabular-nums">
                        {order.trackingCode}
                      </span>
                      {order.isSimulatedDemo ? (
                        <Badge variant="neutral">Contoh Demo</Badge>
                      ) : (
                        <Badge variant="cerulean">Pesanan Anda</Badge>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-medium text-[#0F172A]">{order.customerName}</p>
                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <Badge
                        variant={
                          order.currentStage === 'ready_for_delivery' ? 'emerald' : 'cerulean'
                        }
                      >
                        {stageMeta.stepNumber}/5 · {stageMeta.label}
                      </Badge>
                      <span className="font-semibold text-[#334155] tabular-nums">
                        {formatIdr(order.totalIdr)}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* Active Order Detail & 5-Stage Stepper */}
        <Card className="lg:col-span-8">
          {notFoundCode !== null || selectedOrder === null ? (
            <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-8 text-center">
              <p className="text-base font-semibold text-[#0F172A]">
                {ID_COPY.tracker.emptySearchTitle}
                {notFoundCode !== null ? ` (${notFoundCode})` : ''}
              </p>
              <p className="mt-1.5 text-sm text-[#475569]">
                {ID_COPY.tracker.emptySearchDescription}
              </p>
              <div className="mt-4">
                <Button variant="secondary" onClick={handleResetSearch}>
                  Tampilkan Semua Pesanan Aktif
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCE4EE] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-semibold tracking-tight text-[#0369A1] tabular-nums">
                      {selectedOrder.trackingCode}
                    </h3>
                    <Badge
                      variant={
                        selectedOrder.currentStage === 'ready_for_delivery' ? 'emerald' : 'cerulean'
                      }
                    >
                      {getOrderStageMeta(selectedOrder.currentStage).label}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#0F172A]">
                    {selectedOrder.customerName} ·{' '}
                    <span className="text-[#475569] tabular-nums">
                      {selectedOrder.whatsappNumber}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#475569]">{selectedOrder.address}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      onOpenReceipt(selectedOrder);
                    }}
                  >
                    <PrinterIcon className="h-4 w-4" />
                    <span>{ID_COPY.tracker.viewReceiptCta}</span>
                  </Button>
                  {canAdvanceOrderStage(selectedOrder.currentStage) ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        advanceOrderById(selectedOrder.id);
                      }}
                    >
                      <span>{ID_COPY.tracker.simulateNextStageCta}</span>
                      <ArrowRightIcon className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Badge variant="emerald">{ID_COPY.tracker.completedStageBadge}</Badge>
                  )}
                </div>
              </div>

              {statusAnnouncement.length > 0 ? (
                <p className="rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 py-2 text-xs font-medium text-[#075985]">
                  {statusAnnouncement}
                </p>
              ) : null}

              <dl className="grid gap-3 rounded-xl border border-[#DCE4EE] bg-[#F8FAFC] p-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-[#475569]">Jadwal Penjemputan</dt>
                  <dd className="mt-0.5 font-semibold text-[#0F172A]">
                    {formatWibDateOnly(selectedOrder.pickupDate)} ({selectedSlotLabel})
                  </dd>
                </div>
                <div>
                  <dt className="text-[#475569]">Estimasi Selesai</dt>
                  <dd className="mt-0.5 font-semibold text-[#0369A1] tabular-nums">
                    {formatWibDateTime(selectedOrder.estimatedCompletionIso)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#475569]">Total Estimasi</dt>
                  <dd className="mt-0.5 font-semibold text-[#0F172A] tabular-nums">
                    {formatIdr(selectedOrder.totalIdr)}
                  </dd>
                </div>
              </dl>

              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[#0F172A]">
                    {ID_COPY.tracker.stageLogTitle}
                  </h4>
                  {nextStageMeta !== null ? (
                    <span className="text-xs text-[#475569]">
                      Tahap berikutnya: <strong>{nextStageMeta.label}</strong>
                    </span>
                  ) : null}
                </div>
                <Stepper
                  currentStage={selectedOrder.currentStage}
                  stageHistory={selectedOrder.stageHistory}
                />
              </div>

              <div className="border-t border-[#DCE4EE] pt-4">
                <h4 className="text-sm font-semibold text-[#0F172A]">Rincian Item Pesanan</h4>
                <ul className="mt-2 divide-y divide-[#EDF2F7] text-sm">
                  {selectedOrder.lineItems.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-2">
                      <div>
                        <span className="font-medium text-[#0F172A]">{item.label}</span>
                        <span className="ml-2 text-xs text-[#475569] tabular-nums">
                          ({item.quantityLabel})
                        </span>
                      </div>
                      <span className="font-semibold text-[#0F172A] tabular-nums">
                        {formatIdr(item.lineTotalIdr)}
                      </span>
                    </li>
                  ))}
                </ul>
                {selectedOrder.careNotes.length > 0 ? (
                  <p className="mt-3 rounded-lg bg-[#F8FAFC] px-3 py-2 text-xs text-[#334155]">
                    <strong>Catatan Perawatan:</strong> {selectedOrder.careNotes}
                  </p>
                ) : null}
              </div>
            </div>
          )}
        </Card>
      </div>
    </section>
  );
}
