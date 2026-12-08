import React, { useRef } from 'react';

export interface TapButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  onAction: () => void;
}

/**
 * Reliable action button for smartphones & desktop browsers.
 * Prevents iOS Safari / Android Chrome virtual-keyboard blur layout shifts
 * from dropping synthetic `click` events when tapping Save / Cancel in modals.
 */
export const TapButton: React.FC<TapButtonProps> = ({
  onAction,
  disabled,
  type = 'button',
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onTouchCancel,
  onMouseDown,
  children,
  ...rest
}) => {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastTouchHandledAtRef = useRef<number>(0);

  const blurActiveInput = () => {
    try {
      const active = document.activeElement as HTMLElement | null;
      if (
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT' ||
          active.isContentEditable)
      ) {
        active.blur();
      }
    } catch {
      // ignore
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLButtonElement>) => {
    onMouseDown?.(e);
    if (!disabled) {
      e.preventDefault();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLButtonElement>) => {
    onTouchStart?.(e);
    if (disabled || e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const t = e.touches[0];
    if (t) {
      touchStartRef.current = { x: t.clientX, y: t.clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLButtonElement>) => {
    onTouchMove?.(e);
    const start = touchStartRef.current;
    const t = e.touches[0];
    if (!start || !t) return;
    if (Math.abs(t.clientX - start.x) > 10 || Math.abs(t.clientY - start.y) > 10) {
      touchStartRef.current = null;
    }
  };

  const handleTouchCancel = (e: React.TouchEvent<HTMLButtonElement>) => {
    onTouchCancel?.(e);
    touchStartRef.current = null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLButtonElement>) => {
    onTouchEnd?.(e);
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (disabled || !start) return;
    const t = e.changedTouches[0];
    if (t) {
      const dx = Math.abs(t.clientX - start.x);
      const dy = Math.abs(t.clientY - start.y);
      if (dx > 12 || dy > 12) return;
    }
    e.preventDefault();
    e.stopPropagation();
    lastTouchHandledAtRef.current = Date.now();
    blurActiveInput();
    onAction();
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (disabled) return;
    if (Date.now() - lastTouchHandledAtRef.current < 500) {
      e.preventDefault();
      return;
    }
    blurActiveInput();
    onAction();
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </button>
  );
};
