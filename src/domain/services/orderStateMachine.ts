import { ORDER_STAGES, TRACKING_CODE_PREFIX } from '../constants/laundryConstants';
import type { LaundryOrder, OrderStageId } from '../entities/laundryTypes';

const TRACKING_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function getOrderStageMeta(stage: OrderStageId): (typeof ORDER_STAGES)[number] {
  const found = ORDER_STAGES.find((entry) => entry.id === stage);
  return found ?? ORDER_STAGES[0];
}

export function getOrderStageIndex(stage: OrderStageId): number {
  return ORDER_STAGES.findIndex((entry) => entry.id === stage);
}

export function getNextOrderStage(stage: OrderStageId): OrderStageId | null {
  const currentIndex = getOrderStageIndex(stage);
  const nextEntry = ORDER_STAGES[currentIndex + 1];
  return nextEntry !== undefined ? nextEntry.id : null;
}

export function canAdvanceOrderStage(stage: OrderStageId): boolean {
  return getNextOrderStage(stage) !== null;
}

/**
 * Pure finite state transition advancing a laundry order strictly one step forward
 * along the 5-stage operational workflow while preserving immutable stage history.
 */
export function advanceOrderStage(params: {
  order: LaundryOrder;
  timestampIso: string;
}): LaundryOrder {
  const nextStage = getNextOrderStage(params.order.currentStage);
  if (nextStage === null) {
    return params.order;
  }

  const nextMeta = getOrderStageMeta(nextStage);
  return {
    ...params.order,
    currentStage: nextStage,
    stageHistory: [
      ...params.order.stageHistory,
      {
        stage: nextStage,
        timestampIso: params.timestampIso,
        note: nextMeta.logNote,
      },
    ],
  };
}

/**
 * Generates a deterministic human-readable tracking receipt code (`#BR-YYYY-XXXX`)
 * using FNV-1a 32-bit hashing mapped onto an unambiguous 32-character alphabet.
 */
export function generateTrackingCode(params: { year: number; seedInput: string }): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < params.seedInput.length; i += 1) {
    hash ^= params.seedInput.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }

  const chars: string[] = [];
  let remaining = hash;
  for (let i = 0; i < 4; i += 1) {
    const index = remaining % TRACKING_ALPHABET.length;
    const char = TRACKING_ALPHABET.charAt(index);
    chars.push(char);
    remaining = Math.floor(remaining / TRACKING_ALPHABET.length) ^ ((hash >>> (i * 5)) & 0x1f);
  }

  return `${TRACKING_CODE_PREFIX}-${params.year}-${chars.join('')}`;
}
