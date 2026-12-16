import React, { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';

const EVENT = 'cronium_error_toast';

/** Shows a short, dismissible message when something the person did could not be saved. */
export function reportError(message: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: message }));
}

export const ErrorToast: React.FC = () => {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onError = (e: Event) => {
      const text = (e as CustomEvent<string>).detail;
      if (!text) return;
      setMessage(text);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setMessage(null), 5000);
    };
    window.addEventListener(EVENT, onError);
    return () => {
      window.removeEventListener(EVENT, onError);
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (!message) return null;
  return (
    <div
      role="alert"
      className="fixed inset-x-0 z-[1000] mx-auto flex w-[calc(100%-1.5rem)] max-w-md items-start gap-2 rounded-2xl border border-rose-200 bg-white px-3 py-2.5 text-[13px] text-slate-800 shadow-lg dark:border-rose-900 dark:bg-slate-900 dark:text-slate-100"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 84px)' }}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
      <span className="flex-1">{message}</span>
      <button type="button" onClick={() => setMessage(null)} aria-label="Dismiss" className="rounded-md p-0.5 text-slate-400 hover:text-slate-600">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
