import type { ReactElement } from 'react';
import { PICKUP_SLOTS } from '../../../domain/constants/laundryConstants';
import type { LaundryOrder } from '../../../domain/entities/laundryTypes';
import { getOrderStageMeta } from '../../../domain/services/orderStateMachine';
import { ID_COPY } from '../../../application/copy/idCopy';
import {
  formatIdr,
  formatWibDateOnly,
  formatWibDateTime,
} from '../../../application/utils/formatters';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { BrandMarkIcon, PrinterIcon } from '../../components/icons/UiIcons';

export interface DigitalReceiptDialogProps {
  readonly order: LaundryOrder | null;
  readonly onClose: () => void;
  readonly onTrackOrder: (orderId: string) => void;
}

export function DigitalReceiptDialog({
  order,
  onClose,
  onTrackOrder,
}: DigitalReceiptDialogProps): ReactElement | null {
  if (order === null) {
    return null;
  }

  const slotLabel =
    PICKUP_SLOTS.find((slot) => slot.id === order.pickupSlot)?.label ?? order.pickupSlot;
  const stageMeta = getOrderStageMeta(order.currentStage);

  return (
    <Dialog
      open
      title={ID_COPY.booking.receiptTitle}
      titleId="nota-digital-dialog-title"
      onClose={onClose}
      closeLabel={ID_COPY.booking.closeCta}
    >
      <article className="print-only-nota space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DCE4EE] pb-4">
          <div className="flex items-center gap-2.5">
            <BrandMarkIcon className="h-8 w-8" />
            <div>
              <p className="text-base font-semibold text-[#0F172A]">{ID_COPY.brand.name}</p>
              <p className="text-xs text-[#475569]">{ID_COPY.brand.tagline}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-wider text-[#475569]">
              Kode Pelacakan
            </p>
            <p className="text-lg font-semibold text-[#0369A1] tabular-nums">
              {order.trackingCode}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant={order.currentStage === 'ready_for_delivery' ? 'emerald' : 'cerulean'}>
            Tahap {stageMeta.stepNumber}: {stageMeta.label}
          </Badge>
          <span className="text-xs text-[#475569] tabular-nums">
            Diterbitkan: {formatWibDateTime(order.createdAtIso)}
          </span>
        </div>

        <dl className="grid gap-3 rounded-lg border border-[#DCE4EE] bg-[#F8FAFC] p-4 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-[#475569]">Pelanggan</dt>
            <dd className="mt-0.5 font-semibold text-[#0F172A]">{order.customerName}</dd>
          </div>
          <div>
            <dt className="text-[#475569]">WhatsApp</dt>
            <dd className="mt-0.5 font-semibold text-[#0F172A] tabular-nums">
              {order.whatsappNumber}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[#475569]">Alamat &amp; Patokan</dt>
            <dd className="mt-0.5 font-medium text-[#0F172A]">{order.address}</dd>
          </div>
          <div>
            <dt className="text-[#475569]">Jadwal Penjemputan</dt>
            <dd className="mt-0.5 font-medium text-[#0F172A]">
              {formatWibDateOnly(order.pickupDate)} · {slotLabel}
            </dd>
          </div>
          <div>
            <dt className="text-[#475569]">Estimasi Selesai</dt>
            <dd className="mt-0.5 font-semibold text-[#0369A1] tabular-nums">
              {formatWibDateTime(order.estimatedCompletionIso)}
            </dd>
          </div>
          {order.careNotes.length > 0 ? (
            <div className="sm:col-span-2">
              <dt className="text-[#475569]">Catatan Perawatan</dt>
              <dd className="mt-0.5 font-medium text-[#0F172A]">{order.careNotes}</dd>
            </div>
          ) : null}
        </dl>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Rincian Layanan
          </h3>
          <ul className="mt-2 divide-y divide-[#EDF2F7] border-y border-[#DCE4EE] text-sm">
            {order.lineItems.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                <div>
                  <p className="font-medium text-[#0F172A]">{item.label}</p>
                  <p className="text-xs text-[#475569] tabular-nums">{item.quantityLabel}</p>
                </div>
                <span className="font-semibold text-[#0F172A] tabular-nums">
                  {formatIdr(item.lineTotalIdr)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#475569]">
              <dt>Subtotal</dt>
              <dd className="font-medium text-[#0F172A] tabular-nums">
                {formatIdr(order.subtotalIdr)}
              </dd>
            </div>
            <div className="flex justify-between text-[#475569]">
              <dt>Antar-Jemput Kurir</dt>
              <dd className="font-medium text-[#0F172A] tabular-nums">
                {!order.includeCourierDelivery
                  ? 'Antar Mandiri (Rp0)'
                  : order.deliveryFeeIdr === 0
                    ? 'Gratis'
                    : formatIdr(order.deliveryFeeIdr)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[#DCE4EE] pt-2 text-base font-semibold text-[#0F172A]">
              <dt>Total Estimasi</dt>
              <dd className="text-[#0369A1] tabular-nums">{formatIdr(order.totalIdr)}</dd>
            </div>
          </dl>
        </div>

        <p className="rounded-lg border border-[#DCE4EE] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
          Nota simulasi frontend BilasRapi. Tidak ada pembayaran daring yang diproses.
        </p>

        <div className="no-print flex flex-wrap justify-end gap-2.5 pt-2">
          <Button
            variant="secondary"
            onClick={() => {
              window.print();
            }}
          >
            <PrinterIcon className="h-4 w-4" />
            <span>{ID_COPY.booking.printReceiptCta}</span>
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onTrackOrder(order.id);
              onClose();
            }}
          >
            {ID_COPY.booking.trackThisOrderCta}
          </Button>
        </div>
      </article>
    </Dialog>
  );
}
