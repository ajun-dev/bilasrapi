import { useCallback, useMemo, useRef, useState, type ReactElement } from 'react';
import type { BookingFormInput, LaundryOrder, PickupSlotId } from './domain/entities/laundryTypes';
import type { LaundryOrderRepository } from './domain/ports/laundryOrderRepository';
import type { ServiceCatalogProvider } from './domain/ports/serviceCatalogProvider';
import { getTodayIsoInWib } from './domain/services/laundryEstimator';
import { HttpServiceCatalogProvider } from './infrastructure/api/httpServiceCatalogProvider';
import { LocalStorageOrderRepository } from './infrastructure/repositories/localStorageOrderRepository';
import { useLaundryEstimator } from './application/hooks/useLaundryEstimator';
import { useLaundryOrders } from './application/hooks/useLaundryOrders';
import { useServiceCatalog } from './application/hooks/useServiceCatalog';
import { ErrorBoundary } from './presentation/components/ui/ErrorBoundary';
import { DigitalReceiptDialog } from './presentation/features/booking/DigitalReceiptDialog';
import { PickupBookingSection } from './presentation/features/booking/PickupBookingSection';
import { Iso3758CareGuideSection } from './presentation/features/care-guide/Iso3758CareGuideSection';
import { ServiceEstimatorSection } from './presentation/features/estimator/ServiceEstimatorSection';
import { AppFooter, AppHeader, AppHero } from './presentation/features/layout/AppChrome';
import { OrderTrackerSection } from './presentation/features/tracker/OrderTrackerSection';

export interface AppProps {
  readonly catalogProvider?: ServiceCatalogProvider;
  readonly orderRepository?: LaundryOrderRepository;
}

function BilasRapiWorkspace({ catalogProvider, orderRepository }: AppProps): ReactElement {
  const defaultCatalogProvider = useMemo(
    () => catalogProvider ?? new HttpServiceCatalogProvider(),
    [catalogProvider],
  );
  const defaultOrderRepository = useMemo(
    () => orderRepository ?? new LocalStorageOrderRepository(),
    [orderRepository],
  );

  const catalogState = useServiceCatalog(defaultCatalogProvider);
  const estimator = useLaundryEstimator(catalogState.catalog);
  const ordersState = useLaundryOrders(defaultOrderRepository);

  const [pickupDate, setPickupDate] = useState<string>(() => getTodayIsoInWib());
  const [pickupSlot, setPickupSlot] = useState<PickupSlotId>('morning');
  const [receiptOrder, setReceiptOrder] = useState<LaundryOrder | null>(null);
  const [recommendedNotice, setRecommendedNotice] = useState<string | null>(null);

  const customerNameInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToSection = useCallback((sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (typeof element?.scrollIntoView === 'function') {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleProceedToBooking = useCallback(() => {
    scrollToSection('penjemputan');
    customerNameInputRef.current?.focus({ preventScroll: true });
  }, [scrollToSection]);

  const handleSubmitBooking = useCallback(
    (booking: BookingFormInput) => {
      if (!estimator.estimate?.hasSelectedItems) {
        return;
      }
      const created = ordersState.createOrder({
        booking,
        estimate: estimator.estimate,
        includeCourierDelivery: estimator.input.includeCourierDelivery,
      });
      setReceiptOrder(created);
    },
    [estimator.estimate, estimator.input.includeCourierDelivery, ordersState],
  );

  const handleSelectRecommendedService = useCallback(
    (params: { serviceId: string; fabricName: string; serviceLabel: string }) => {
      estimator.selectRecommendedService(params.serviceId);
      setRecommendedNotice(
        `Layanan disarankan untuk ${params.fabricName} (${params.serviceLabel}) telah dipilih di kalkulator.`,
      );
      scrollToSection('kalkulator');
    },
    [estimator, scrollToSection],
  );

  const handleTrackOrderFromReceipt = useCallback(
    (orderId: string) => {
      ordersState.selectOrderById(orderId);
      scrollToSection('lacak');
    },
    [ordersState, scrollToSection],
  );

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-[#0F172A]">
      <AppHeader activeOrderCount={ordersState.orders.length} />
      <AppHero />

      <main id="konten-utama" className="mx-auto max-w-6xl px-4 sm:px-6">
        <ServiceEstimatorSection
          status={catalogState.status}
          catalog={catalogState.catalog}
          catalogSource={catalogState.source}
          catalogProblem={catalogState.problem}
          onReloadCatalog={catalogState.reload}
          estimator={estimator}
          pickupDateIso={pickupDate}
          pickupSlot={pickupSlot}
          recommendedNotice={recommendedNotice}
          onProceedToBooking={handleProceedToBooking}
        />

        <PickupBookingSection
          estimate={estimator.estimate}
          includeCourierDelivery={estimator.input.includeCourierDelivery}
          pickupDate={pickupDate}
          pickupSlot={pickupSlot}
          onPickupDateChange={setPickupDate}
          onPickupSlotChange={setPickupSlot}
          onSubmitBooking={handleSubmitBooking}
          customerNameInputRef={customerNameInputRef}
        />

        <OrderTrackerSection
          ordersState={ordersState}
          onOpenReceipt={(order) => {
            setReceiptOrder(order);
          }}
        />

        <Iso3758CareGuideSection onSelectRecommendedService={handleSelectRecommendedService} />
      </main>

      <AppFooter />

      <DigitalReceiptDialog
        order={receiptOrder}
        onClose={() => {
          setReceiptOrder(null);
        }}
        onTrackOrder={handleTrackOrderFromReceipt}
      />
    </div>
  );
}

export default function App(props: AppProps): ReactElement {
  return (
    <ErrorBoundary>
      <BilasRapiWorkspace {...props} />
    </ErrorBoundary>
  );
}
