import { describe, expect, it } from 'vitest';
import {
  advanceOrderStage,
  canAdvanceOrderStage,
  generateTrackingCode,
  getNextOrderStage,
} from '../../domain/services/orderStateMachine';
import { filterFabricCareGuide } from '../../domain/services/iso3758CareCatalog';
import { createSeedDemoOrders } from '../../infrastructure/data/seedDemoOrders';

describe('orderStateMachine — pure 5-stage FSM and deterministic tracking codes', () => {
  it('advances an order step-by-step until ready_for_delivery and stops cleanly', () => {
    const seedOrders = createSeedDemoOrders();
    const initialOrder = seedOrders[0];
    expect(initialOrder).toBeDefined();
    if (initialOrder === undefined) {
      return;
    }

    expect(initialOrder.currentStage).toBe('weighed_and_washed');
    expect(getNextOrderStage('weighed_and_washed')).toBe('dried_and_ironed');

    const stage3 = advanceOrderStage({
      order: initialOrder,
      timestampIso: '2026-12-19T14:00:00+07:00',
    });
    expect(stage3.currentStage).toBe('dried_and_ironed');
    expect(stage3.stageHistory).toHaveLength(initialOrder.stageHistory.length + 1);

    const stage4 = advanceOrderStage({
      order: stage3,
      timestampIso: '2026-12-19T16:00:00+07:00',
    });
    expect(stage4.currentStage).toBe('quality_checked');

    const stage5 = advanceOrderStage({
      order: stage4,
      timestampIso: '2026-12-19T17:30:00+07:00',
    });
    expect(stage5.currentStage).toBe('ready_for_delivery');
    expect(canAdvanceOrderStage(stage5.currentStage)).toBe(false);

    const unchanged = advanceOrderStage({
      order: stage5,
      timestampIso: '2026-12-19T19:00:00+07:00',
    });
    expect(unchanged).toBe(stage5);
  });

  it('generates deterministic #BR-YYYY-XXXX tracking codes', () => {
    const codeA = generateTrackingCode({ year: 2026, seedInput: 'nadia-2026-12-19-morning' });
    const codeB = generateTrackingCode({ year: 2026, seedInput: 'nadia-2026-12-19-morning' });
    const codeC = generateTrackingCode({ year: 2026, seedInput: 'budi-2026-12-19-afternoon' });

    expect(codeA).toMatch(/^#BR-2026-[A-Z2-9]{4}$/);
    expect(codeA).toBe(codeB);
    expect(codeA).not.toBe(codeC);
  });

  it('filters ISO 3758 fabric care catalog by category and search keyword', () => {
    const halus = filterFabricCareGuide({ category: 'halus', query: '' });
    expect(halus.map((item) => item.id)).toEqual(['batik-tulis', 'wol-rajut', 'sutra']);

    const batik = filterFabricCareGuide({ category: 'all', query: 'lerak' });
    expect(batik).toHaveLength(1);
    expect(batik[0]?.fabricName).toBe('Batik Tulis');
  });
});
