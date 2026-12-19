import type { ReactElement } from 'react';
import { APP_VERSION } from '../../../domain/constants/laundryConstants';
import { ID_COPY } from '../../../application/copy/idCopy';
import { Badge } from '../../components/ui/Badge';
import { BrandMarkIcon, CheckIcon, ClockIcon, TruckIcon } from '../../components/icons/UiIcons';

export interface AppHeaderProps {
  readonly activeOrderCount: number;
}

export function AppHeader({ activeOrderCount }: AppHeaderProps): ReactElement {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#DCE4EE] bg-white/95 backdrop-blur-xs">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[#0369A1] focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        {ID_COPY.nav.skipToMain}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <a href="#beranda" className="flex items-center gap-2.5 rounded-md focus-visible:outline-2">
          <BrandMarkIcon className="h-8 w-8 shrink-0" />
          <div>
            <span className="block text-base font-semibold leading-tight tracking-tight text-[#0F172A]">
              {ID_COPY.brand.name}
            </span>
            <span className="block text-[11px] font-medium text-[#475569]">
              {ID_COPY.brand.locationBadge}
            </span>
          </div>
        </a>

        <nav aria-label="Navigasi utama" className="flex flex-wrap items-center gap-1 sm:gap-2">
          <a
            href="#kalkulator"
            className="rounded-lg px-3 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            {ID_COPY.nav.estimator}
          </a>
          <a
            href="#penjemputan"
            className="rounded-lg px-3 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            {ID_COPY.nav.booking}
          </a>
          <a
            href="#lacak"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <span>{ID_COPY.nav.tracker}</span>
            <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#E0F2FE] px-1.5 py-0.5 text-xs font-semibold text-[#075985] tabular-nums">
              {activeOrderCount}
            </span>
          </a>
          <a
            href="#panduan-iso"
            className="rounded-lg px-3 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            {ID_COPY.nav.careGuide}
          </a>
        </nav>
      </div>
    </header>
  );
}

export function AppHero(): ReactElement {
  return (
    <section
      id="beranda"
      aria-labelledby="hero-heading"
      className="no-print border-b border-[#DCE4EE] bg-white"
    >
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-14">
        <div className="lg:col-span-7">
          <Badge variant="cerulean">{ID_COPY.hero.eyebrow}</Badge>
          <h1
            id="hero-heading"
            className="mt-4 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl sm:leading-[1.18]"
          >
            {ID_COPY.hero.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#475569]">
            {ID_COPY.hero.subtitle}
          </p>

          <ul className="mt-6 space-y-2.5 text-sm text-[#334155]">
            {ID_COPY.hero.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[#047857]">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#kalkulator"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#075985]"
            >
              Hitung Estimasi Sekarang
            </a>
            <a
              href="#lacak"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
            >
              Lacak Pesanan Aktif
            </a>
          </div>
        </div>

        <aside
          aria-label="Ringkasan standar operasional BilasRapi"
          className="rounded-xl border border-[#DCE4EE] bg-[#F8FAFC] p-5 sm:p-6 lg:col-span-5"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
            Standar Layanan Terukur
          </p>
          <dl className="mt-4 divide-y divide-[#DCE4EE]">
            <div className="flex items-start justify-between gap-4 py-3 first:pt-0">
              <dt className="flex items-center gap-2 text-sm text-[#334155]">
                <ClockIcon className="h-4 w-4 text-[#0369A1]" />
                <span>Pilihan Waktu Selesai</span>
              </dt>
              <dd className="text-right text-sm font-semibold text-[#0F172A] tabular-nums">
                6 / 24 / 48 Jam
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="flex items-center gap-2 text-sm text-[#334155]">
                <TruckIcon className="h-4 w-4 text-[#0369A1]" />
                <span>Gratis Antar-Jemput</span>
              </dt>
              <dd className="text-right text-sm font-semibold text-[#047857] tabular-nums">
                Min. Rp50.000
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-sm text-[#334155]">Tarif Kiloan Mulai Dari</dt>
              <dd className="text-right text-sm font-semibold text-[#0F172A] tabular-nums">
                Rp6.000 / kg
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4 py-3 last:pb-0">
              <dt className="text-sm text-[#334155]">Acuan Perawatan Serat</dt>
              <dd className="text-right text-sm font-semibold text-[#0F172A]">ISO 3758:2023</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}

export function AppFooter(): ReactElement {
  return (
    <footer className="no-print mt-16 border-t border-[#DCE4EE] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-xs text-[#475569] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>{ID_COPY.footer.note}</p>
        <p className="font-medium text-[#334155] tabular-nums">
          Versi {APP_VERSION} · Mata Uang IDR · Zona Waktu WIB
        </p>
      </div>
    </footer>
  );
}
