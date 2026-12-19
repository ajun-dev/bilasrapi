import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../../App';
import type {
  CatalogFetchResult,
  ServiceCatalogProvider,
} from '../../domain/ports/serviceCatalogProvider';
import { FALLBACK_SERVICE_CATALOG } from '../../infrastructure/data/fallbackServiceCatalog';
import { InMemoryOrderRepository } from '../../infrastructure/repositories/inMemoryOrderRepository';

class StubServiceCatalogProvider implements ServiceCatalogProvider {
  public async fetchCatalog(): Promise<CatalogFetchResult> {
    return Promise.resolve({
      catalog: FALLBACK_SERVICE_CATALOG,
      source: 'remote',
    });
  }
}

describe('BilasRapi end-to-end integration flow', () => {
  it('completes estimate -> book pickup -> digital receipt -> track & advance status -> ISO 3758 shortcut', async () => {
    const user = userEvent.setup();
    const orderRepository = new InMemoryOrderRepository();

    render(
      <App catalogProvider={new StubServiceCatalogProvider()} orderRepository={orderRepository} />,
    );

    // Wait for catalog to finish loading
    await screen.findByRole('button', { name: /Cuci Komplit Reguler 48 Jam/i });

    // 1. Adjust kiloan weight (+0.5 kg from 3.0 kg -> 3.5 kg) and add 1 Jas / Blazer
    await user.click(screen.getByRole('button', { name: 'Tambah berat 0,5 kg' }));
    expect(screen.getByText('3,5 kg', { selector: 'output' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tambah jumlah Jas / Blazer' }));
    expect(screen.getByLabelText('Jumlah Jas / Blazer')).toHaveTextContent('1');

    // Subtotal = 3.5 * 8000 (28000) + 35000 = 63000 (>= 50000 -> Gratis ongkir)
    expect(screen.getByText(/Gratis Ongkir Kurir aktif untuk pesanan ini/i)).toBeInTheDocument();

    // 2. Validate booking form error handling first
    await user.click(screen.getByRole('button', { name: /Konfirmasi Jadwal & Terbitkan Nota/i }));
    expect(screen.getByText(/Nama pelanggan minimal 2 karakter/i)).toBeInTheDocument();

    // Fill valid Indonesian booking form
    await user.type(screen.getByLabelText(/Nama Pelanggan/i), 'Sinta Wijaya');
    await user.type(screen.getByLabelText(/Nomor WhatsApp Indonesia/i), '081234567890');
    await user.type(
      screen.getByLabelText(/Alamat Penjemputan/i),
      'Jl. Cikini Raya No. 45, Jakarta Pusat (depan toko buku)',
    );
    await user.type(screen.getByLabelText(/Catatan Perawatan Khusus/i), 'Pisahkan batik halus.');

    await user.click(screen.getByRole('button', { name: /Konfirmasi Jadwal & Terbitkan Nota/i }));

    // Verify Digital Receipt dialog opens with deterministic #BR-YYYY-XXXX code
    const receiptDialog = await screen.findByRole('dialog');
    expect(within(receiptDialog).getByText('Nota Digital BilasRapi')).toBeInTheDocument();
    expect(within(receiptDialog).getByText('Sinta Wijaya')).toBeInTheDocument();
    expect(within(receiptDialog).getByText(/#BR-\d{4}-[A-Z2-9]{4}/)).toBeInTheDocument();

    // Close receipt by clicking "Pantau di Pelacak Cucian"
    await user.click(
      within(receiptDialog).getByRole('button', { name: /Pantau di Pelacak Cucian/i }),
    );

    // 3. Advance status in Order Tracker from Stage 1 -> Stage 2
    const trackerSection = document.getElementById('lacak');
    expect(trackerSection).not.toBeNull();
    if (trackerSection !== null) {
      const withinTracker = within(trackerSection);
      expect(withinTracker.getByText(/1\. Dijemput Kurir/)).toBeInTheDocument();

      await user.click(
        withinTracker.getByRole('button', { name: /Simulasikan Tahap Berikutnya/i }),
      );

      const currentStepItem = trackerSection.querySelector('li[aria-current="step"]');
      expect(currentStepItem?.textContent).toContain('2. Ditimbang & Dicuci');
    }

    // 4. Filter ISO 3758 Care Guide and trigger "Gunakan Layanan Disarankan"
    const careSection = document.getElementById('panduan-iso');
    expect(careSection).not.toBeNull();
    if (careSection !== null) {
      const withinCare = within(careSection);
      await user.click(withinCare.getByRole('button', { name: 'Item Khusus' }));
      expect(withinCare.getByText('Sepatu Kanvas')).toBeInTheDocument();
      expect(withinCare.queryByText('Katun')).not.toBeInTheDocument();

      await user.click(withinCare.getByRole('button', { name: /Gunakan Layanan Disarankan/i }));
    }

    // Verify Sepatu Sneakers was pre-selected (quantity 1) in Estimator
    expect(screen.getByLabelText('Jumlah Sepatu Sneakers')).toHaveTextContent('1');
    expect(
      screen.getByText(/Layanan disarankan untuk Sepatu Kanvas \(Sepatu Sneakers\) telah dipilih/i),
    ).toBeInTheDocument();
  });
});
