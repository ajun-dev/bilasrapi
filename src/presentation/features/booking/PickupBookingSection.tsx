import { useState, type ReactElement, type RefObject, type SyntheticEvent } from 'react';
import { PICKUP_SLOTS } from '../../../domain/constants/laundryConstants';
import type {
  BookingFormInput,
  LaundryEstimate,
  PickupSlotId,
} from '../../../domain/entities/laundryTypes';
import { createBookingFormSchema } from '../../../domain/entities/schemas';
import {
  computeEstimatedCompletion,
  getTodayIsoInWib,
} from '../../../domain/services/laundryEstimator';
import { ID_COPY } from '../../../application/copy/idCopy';
import { formatIdr, formatWibDateTime } from '../../../application/utils/formatters';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input, Textarea } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { InfoIcon } from '../../components/icons/UiIcons';

export interface PickupBookingSectionProps {
  readonly estimate: LaundryEstimate | null;
  readonly includeCourierDelivery: boolean;
  readonly pickupDate: string;
  readonly pickupSlot: PickupSlotId;
  readonly onPickupDateChange: (dateIso: string) => void;
  readonly onPickupSlotChange: (slot: PickupSlotId) => void;
  readonly onSubmitBooking: (booking: BookingFormInput) => void;
  readonly customerNameInputRef: RefObject<HTMLInputElement | null>;
}

type FieldErrors = Partial<Record<keyof BookingFormInput, string>>;

export function PickupBookingSection({
  estimate,
  includeCourierDelivery,
  pickupDate,
  pickupSlot,
  onPickupDateChange,
  onPickupSlotChange,
  onSubmitBooking,
  customerNameInputRef,
}: PickupBookingSectionProps): ReactElement {
  const minPickupDateIso = getTodayIsoInWib();

  const [customerName, setCustomerName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [address, setAddress] = useState('');
  const [careNotes, setCareNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formErrorSummary, setFormErrorSummary] = useState<string | null>(null);

  const hasSelectedItems = estimate?.hasSelectedItems ?? false;
  const estimatedCompletionIso =
    estimate !== null && hasSelectedItems
      ? computeEstimatedCompletion({
          pickupDateIso: pickupDate,
          pickupSlot,
          turnaroundHours: estimate.maxTurnaroundHours,
        })
      : null;

  const clearFieldError = (field: keyof BookingFormInput): void => {
    setFieldErrors((prev) => {
      if (prev[field] === undefined) {
        return prev;
      }
      const next: FieldErrors = {};
      for (const [key, value] of Object.entries(prev)) {
        if (key !== field && value.length > 0) {
          next[key as keyof BookingFormInput] = value;
        }
      }
      return next;
    });
  };

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!hasSelectedItems) {
      setFormErrorSummary(
        'Pilih minimal satu layanan kiloan atau satuan di kalkulator sebelum menjadwalkan penjemputan.',
      );
      return;
    }

    const schema = createBookingFormSchema(minPickupDateIso);
    const parsed = schema.safeParse({
      customerName,
      whatsappNumber,
      address,
      pickupDate,
      pickupSlot,
      careNotes,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string' && nextErrors[key as keyof BookingFormInput] === undefined) {
          nextErrors[key as keyof BookingFormInput] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      setFormErrorSummary('Mohon periksa kembali kolom formulir yang ditandai merah.');
      return;
    }

    setFieldErrors({});
    setFormErrorSummary(null);
    onSubmitBooking(parsed.data);
    setCustomerName('');
    setWhatsappNumber('');
    setAddress('');
    setCareNotes('');
  };

  return (
    <section
      id="penjemputan"
      aria-labelledby="booking-heading"
      className="no-print scroll-mt-24 border-t border-[#DCE4EE] py-10 sm:py-12"
    >
      <div className="mb-6">
        <h2 id="booking-heading" className="text-2xl font-semibold tracking-tight text-[#0F172A]">
          {ID_COPY.booking.sectionTitle}
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm text-[#475569]">
          {ID_COPY.booking.sectionDescription}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <Card className="lg:col-span-8">
          <div
            role="note"
            className="mb-6 flex items-start gap-2.5 rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-4 py-3 text-xs leading-relaxed text-[#075985]"
          >
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{ID_COPY.booking.simulationNotice}</p>
          </div>

          {formErrorSummary !== null ? (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B91C1C]"
            >
              {formErrorSummary}
            </div>
          ) : null}

          <form noValidate onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="booking-customer-name"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  Nama Pelanggan
                  <span aria-hidden="true" className="ml-0.5 text-[#B91C1C]">
                    *
                  </span>
                </label>
                <input
                  ref={customerNameInputRef}
                  id="booking-customer-name"
                  name="customerName"
                  type="text"
                  autoComplete="name"
                  maxLength={50}
                  placeholder="Contoh: Raka Pratama"
                  value={customerName}
                  aria-invalid={fieldErrors.customerName !== undefined}
                  aria-describedby={
                    fieldErrors.customerName !== undefined
                      ? 'booking-customer-name-error'
                      : 'booking-customer-name-hint'
                  }
                  onChange={(event) => {
                    setCustomerName(event.target.value);
                    clearFieldError('customerName');
                  }}
                  className={`block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-colors ${
                    fieldErrors.customerName !== undefined
                      ? 'border-[#DC2626]'
                      : 'border-[#CBD5E1] hover:border-[#94A3B8] focus:border-[#0369A1]'
                  }`}
                />
                <p id="booking-customer-name-hint" className="text-xs text-[#475569]">
                  2–50 karakter untuk tercetak pada nota digital.
                </p>
                {fieldErrors.customerName !== undefined ? (
                  <p
                    id="booking-customer-name-error"
                    role="alert"
                    className="text-xs font-medium text-[#B91C1C]"
                  >
                    {fieldErrors.customerName}
                  </p>
                ) : null}
              </div>

              <Input
                id="booking-whatsapp"
                name="whatsappNumber"
                type="tel"
                autoComplete="tel"
                requiredMark
                label="Nomor WhatsApp Indonesia"
                placeholder="081234567890 atau +6281234567890"
                hint="Digunakan pada nota untuk konfirmasi kurir (format 08... atau +628...)."
                value={whatsappNumber}
                {...(fieldErrors.whatsappNumber !== undefined
                  ? { error: fieldErrors.whatsappNumber }
                  : {})}
                onChange={(event) => {
                  setWhatsappNumber(event.target.value);
                  clearFieldError('whatsappNumber');
                }}
              />
            </div>

            <Textarea
              id="booking-address"
              name="address"
              requiredMark
              rows={3}
              maxLength={160}
              label="Alamat Penjemputan & Patokan"
              placeholder="Contoh: Jl. Tebet Barat Dalam IV No. 22, Jakarta Selatan (rumah pagar putih dekat minimarket)"
              hint={`${address.trim().length}/160 karakter (minimal 10 karakter).`}
              value={address}
              {...(fieldErrors.address !== undefined ? { error: fieldErrors.address } : {})}
              onChange={(event) => {
                setAddress(event.target.value);
                clearFieldError('address');
              }}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                id="booking-pickup-date"
                name="pickupDate"
                type="date"
                requiredMark
                min={minPickupDateIso}
                label="Tanggal Penjemputan"
                hint="Minimal hari ini sesuai waktu WIB."
                value={pickupDate}
                {...(fieldErrors.pickupDate !== undefined ? { error: fieldErrors.pickupDate } : {})}
                onChange={(event) => {
                  onPickupDateChange(event.target.value);
                  clearFieldError('pickupDate');
                }}
              />

              <Select
                id="booking-pickup-slot"
                name="pickupSlot"
                requiredMark
                label="Slot Jam Penjemputan"
                hint="Estimasi selesai dihitung otomatis dari slot ini."
                value={pickupSlot}
                options={PICKUP_SLOTS.map((slot) => ({ value: slot.id, label: slot.label }))}
                {...(fieldErrors.pickupSlot !== undefined ? { error: fieldErrors.pickupSlot } : {})}
                onChange={(event) => {
                  onPickupSlotChange(event.target.value as PickupSlotId);
                }}
              />
            </div>

            <Textarea
              id="booking-care-notes"
              name="careNotes"
              rows={2}
              maxLength={100}
              label="Catatan Perawatan Khusus (Opsional)"
              placeholder="Contoh: Pisahkan kemeja putih, hindari pewangi menyengat."
              hint={`${careNotes.length}/100 karakter.`}
              value={careNotes}
              {...(fieldErrors.careNotes !== undefined ? { error: fieldErrors.careNotes } : {})}
              onChange={(event) => {
                setCareNotes(event.target.value);
                clearFieldError('careNotes');
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE4EE] pt-4">
              <p className="text-xs text-[#475569]">
                Kode nota <span className="font-semibold text-[#0F172A]">#BR-YYYY-XXXX</span>{' '}
                diterbitkan instan setelah konfirmasi.
              </p>
              <Button type="submit" variant="primary" size="lg" disabled={!hasSelectedItems}>
                {ID_COPY.booking.submitCta}
              </Button>
            </div>
          </form>
        </Card>

        <aside aria-label="Ringkasan pesanan untuk penjemputan" className="lg:col-span-4">
          <Card tone="subtle">
            <h3 className="text-sm font-semibold text-[#0F172A]">Ringkasan Jadwal &amp; Biaya</h3>
            {estimate === null || !hasSelectedItems ? (
              <p className="mt-3 text-xs leading-relaxed text-[#475569]">
                Pilih layanan di bagian Kalkulator Biaya terlebih dahulu agar rincian pesanan tampil
                di sini.
              </p>
            ) : (
              <dl className="mt-4 space-y-3 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#475569]">Jumlah Item Layanan</dt>
                  <dd className="font-semibold text-[#0F172A] tabular-nums">
                    {estimate.lineItems.length} baris
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#475569]">Metode Kurir</dt>
                  <dd className="font-semibold text-[#0F172A]">
                    {includeCourierDelivery ? 'Antar-Jemput Kurir' : 'Antar Mandiri ke Outlet'}
                  </dd>
                </div>
                {estimatedCompletionIso !== null ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#475569]">Estimasi Selesai</dt>
                    <dd className="text-right font-semibold text-[#0369A1] tabular-nums">
                      {formatWibDateTime(estimatedCompletionIso)}
                    </dd>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between border-t border-[#DCE4EE] pt-3">
                  <dt className="text-sm font-semibold text-[#0F172A]">Total Estimasi</dt>
                  <dd className="text-lg font-semibold text-[#0369A1] tabular-nums">
                    {formatIdr(estimate.totalIdr)}
                  </dd>
                </div>
              </dl>
            )}
          </Card>
        </aside>
      </div>
    </section>
  );
}
