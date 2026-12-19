import { useEffect, useRef, type ReactElement, type ReactNode } from 'react';
import { Button } from './Button';

export interface DialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly titleId: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
  readonly closeLabel?: string;
}

/**
 * Accessible modal dialog built on the native HTML `<dialog>` element.
 */
export function Dialog({
  open,
  title,
  titleId,
  onClose,
  children,
  closeLabel = 'Tutup',
}: DialogProps): ReactElement | null {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }

    if (open) {
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', 'true');
        }
      }
    } else if (dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(94vw,640px)] rounded-xl border border-[#DCE4EE] bg-white p-0 text-[#0F172A] shadow-xl"
    >
      <div className="no-print flex items-center justify-between border-b border-[#DCE4EE] px-5 py-4 sm:px-6">
        <h2 id={titleId} className="text-base font-semibold text-[#0F172A]">
          {title}
        </h2>
        <Button variant="ghost" size="sm" onClick={onClose} aria-label={closeLabel}>
          {closeLabel}
        </Button>
      </div>
      <div className="max-h-[82vh] overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
    </dialog>
  );
}
