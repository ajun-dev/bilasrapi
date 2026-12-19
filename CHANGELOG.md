# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-19

### Added

- Versioned static REST catalog (`/api/v1/services.json`) documented with OpenAPI 3.1.0 (`docs/openapi/laundry-services.openapi.yaml`) and runtime-validated with Zod.
- Integer half-kilogram and integer IDR laundry cost estimator covering Kiloan and Satuan services, optional add-ons, free-delivery threshold logic, and automatic turnaround ETA calculation in WIB (`Asia/Jakarta`).
- Accessible simulated pickup booking form with Zod validation, deterministic `#BR-YYYY-XXXX` digital receipt generation, `localStorage` persistence, and print-ready digital nota (`@media print`).
- Interactive 5-stage laundry order tracker with pre-seeded demo orders, timestamped stage logs, and live status progression simulation (`aria-live="polite"`).
- Filterable ISO 3758 textile care guide featuring bespoke inline SVG care symbols and one-click service pre-selection in the estimator.
- Strict Content-Security-Policy hardening, RFC 9457 Problem Details normalization, offline catalog fallback, React Error Boundary, and Vitest + React Testing Library test suite.
