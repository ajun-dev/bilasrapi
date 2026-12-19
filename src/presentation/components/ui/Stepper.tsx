import type { ReactElement } from 'react';
import { ORDER_STAGES } from '../../../domain/constants/laundryConstants';
import type { OrderStageId, OrderStageLogEntry } from '../../../domain/entities/laundryTypes';
import { getOrderStageIndex } from '../../../domain/services/orderStateMachine';
import { formatWibShortTimestamp } from '../../../application/utils/formatters';
import { CheckIcon } from '../icons/UiIcons';

export interface StepperProps {
  readonly currentStage: OrderStageId;
  readonly stageHistory: readonly OrderStageLogEntry[];
}

export function Stepper({ currentStage, stageHistory }: StepperProps): ReactElement {
  const currentIndex = getOrderStageIndex(currentStage);

  return (
    <ol aria-label="Tahapan proses cucian" className="space-y-3">
      {ORDER_STAGES.map((stage, index) => {
        const isCompleted =
          index < currentIndex ||
          (index === ORDER_STAGES.length - 1 && currentIndex === ORDER_STAGES.length - 1);
        const isCurrent = index === currentIndex;
        const historyEntry = stageHistory.find((entry) => entry.stage === stage.id);

        return (
          <li
            key={stage.id}
            aria-current={isCurrent ? 'step' : undefined}
            className={`flex items-start gap-3.5 rounded-lg border p-3.5 transition-colors ${
              isCurrent
                ? 'border-[#0369A1] bg-[#F0F9FF]'
                : isCompleted
                  ? 'border-[#A7F3D0] bg-[#ECFDF5]/60'
                  : 'border-[#E2E8F0] bg-white'
            }`}
          >
            <div
              aria-hidden="true"
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                isCompleted
                  ? 'bg-[#047857] text-white'
                  : isCurrent
                    ? 'bg-[#0369A1] text-white'
                    : 'border border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]'
              }`}
            >
              {isCompleted ? <CheckIcon className="h-4 w-4" /> : stage.stepNumber}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={`text-sm font-semibold ${
                    isCurrent || isCompleted ? 'text-[#0F172A]' : 'text-[#475569]'
                  }`}
                >
                  {stage.stepNumber}. {stage.label}
                </p>
                {historyEntry !== undefined ? (
                  <span className="text-xs font-medium text-[#475569] tabular-nums">
                    {formatWibShortTimestamp(historyEntry.timestampIso)}
                  </span>
                ) : (
                  <span className="text-xs text-[#64748B]">Menunggu tahap sebelumnya</span>
                )}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                {historyEntry !== undefined ? historyEntry.note : stage.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
