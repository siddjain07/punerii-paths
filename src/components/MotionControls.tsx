import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';

/**
 * 1. Toggle Squash Button:
 * Triggers a springy squash-and-stretch animation on toggle click/tap.
 */
interface SquashToggleButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const SquashToggleButton: React.FC<SquashToggleButtonProps> = ({
  children,
  className = '',
  onClick,
  ...rest
}) => {
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setAnimating(false);
    window.requestAnimationFrame(() => {
      setAnimating(true);
    });
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setAnimating(false), 290);
    onClick?.(e);
  };

  return (
    <button
      {...rest}
      onClick={handleClick}
      className={`transition-transform active:scale-x-110 active:scale-y-90 ${
        animating ? 'toggle-squash-anim' : ''
      } ${className}`}
    >
      {children}
    </button>
  );
};

/**
 * 2. Hold to Confirm Button:
 * Only for confirmation-oriented actions (Start Navigation, End Trip, Switch Route, Save).
 * Requires pressing and holding for holdDurationMs (default 750ms) with live fill progress.
 */
interface HoldToConfirmButtonProps {
  onConfirm: () => void;
  label: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  holdDurationMs?: number;
  disabled?: boolean;
  className?: string;
  fillClassName?: string;
  icon?: React.ReactNode;
  title?: string;
}

export const HoldToConfirmButton: React.FC<HoldToConfirmButtonProps> = ({
  onConfirm,
  label,
  holdingLabel = 'Hold to confirm...',
  confirmedLabel = 'Confirmed!',
  holdDurationMs = 450,
  disabled = false,
  className = '',
  fillClassName = 'bg-white/25',
  icon,
  title = 'Press and hold to confirm',
}) => {
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [justConfirmed, setJustConfirmed] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const confirmedResetRef = useRef<number | null>(null);

  const stopHold = (resetProgress = true) => {
    setIsHolding(false);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (resetProgress) {
      setProgress(0);
    }
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (confirmedResetRef.current !== null) {
        window.clearTimeout(confirmedResetRef.current);
      }
    };
  }, []);

  const startHold = (e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    if (disabled || justConfirmed) return;
    setIsHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(100, (elapsed / holdDurationMs) * 100);
      setProgress(pct);

      if (pct >= 100) {
        stopHold(false);
        setJustConfirmed(true);
        onConfirm();
        confirmedResetRef.current = window.setTimeout(() => {
          setJustConfirmed(false);
          setProgress(0);
        }, 450);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      title={title}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={startHold}
      onPointerUp={() => stopHold(true)}
      onPointerLeave={() => stopHold(true)}
      onPointerCancel={() => stopHold(true)}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          startHold(e);
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          stopHold(true);
        }
      }}
      className={`relative select-none overflow-hidden transition-transform ${
        isHolding ? 'scale-[0.97]' : 'active:scale-[0.98]'
      } ${className}`}
    >
      {/* Sweeping hold fill bar */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 transition-none ${fillClassName}`}
        style={{ width: `${progress}%` }}
      />
      <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
        {justConfirmed ? (
          <>
            <Check className="h-3.5 w-3.5" />
            <span>{confirmedLabel}</span>
          </>
        ) : (
          <>
            {icon}
            <span>{isHolding ? holdingLabel : label}</span>
          </>
        )}
      </span>
    </button>
  );
};

/**
 * 3. Tap Pill Glide Group:
 * Smoothly glides an elevated pill behind the selected option with spring physics + tap squash.
 */
export interface GlidingPillOption<T extends string | number | null> {
  key: string;
  value: T;
  label: React.ReactNode;
}

interface GlidingPillGroupProps<T extends string | number | null> {
  options: Array<GlidingPillOption<T>>;
  activeKey: string;
  onSelect: (opt: GlidingPillOption<T>) => void;
  containerClassName?: string;
  pillClassName?: string;
  buttonClassName?: string;
  activeTextClassName?: string;
  inactiveTextClassName?: string;
}

export function GlidingPillGroup<T extends string | number | null>({
  options,
  activeKey,
  onSelect,
  containerClassName = 'relative flex items-center rounded-xl bg-emerald-50 p-1 dark:bg-[#071c14]',
  pillClassName = 'bg-emerald-700 dark:bg-emerald-600 shadow-sm',
  buttonClassName = 'flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold',
  activeTextClassName = 'text-white',
  inactiveTextClassName = 'text-slate-600 hover:text-emerald-800 dark:text-emerald-100/80 dark:hover:text-white',
}: GlidingPillGroupProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
    ready: boolean;
  }>({ x: 0, y: 0, w: 0, h: 0, ready: false });
  const [squashKey, setSquashKey] = useState<string | null>(null);

  const measure = () => {
    const el = itemRefs.current[activeKey];
    if (!el) return;
    setIndicator({
      x: el.offsetLeft,
      y: el.offsetTop,
      w: el.offsetWidth,
      h: el.offsetHeight,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    measure();
  }, [activeKey, options.length]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(container);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [activeKey]);

  return (
    <div ref={containerRef} className={containerClassName}>
      {indicator.ready && (
        <span
          aria-hidden="true"
          className={`pill-glide-indicator pointer-events-none absolute left-0 top-0 rounded-lg ${pillClassName} ${
            squashKey === activeKey ? 'toggle-squash-anim' : ''
          }`}
          style={{
            width: `${indicator.w}px`,
            height: `${indicator.h}px`,
            transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
          }}
        />
      )}
      {options.map((opt) => {
        const isActive = opt.key === activeKey;
        return (
          <button
            key={opt.key}
            ref={(el) => {
              itemRefs.current[opt.key] = el;
            }}
            type="button"
            onClick={() => {
              setSquashKey(opt.key);
              window.setTimeout(() => setSquashKey(null), 290);
              onSelect(opt);
            }}
            className={`relative z-10 transition-colors active:scale-x-105 active:scale-y-95 ${buttonClassName} ${
              isActive ? activeTextClassName : inactiveTextClassName
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * 4. Button to Progress:
 * Button morphs into a sleek animated progress bar while confirming the destination.
 */
interface ButtonToProgressProps {
  label: string;
  progressLabel?: string;
  icon?: React.ReactNode;
  onConfirmAction: () => void;
  durationMs?: number;
  className?: string;
}

export const ButtonToProgress: React.FC<ButtonToProgressProps> = ({
  label,
  progressLabel = 'Confirming...',
  icon,
  onConfirmAction,
  durationMs = 380,
  className = '',
}) => {
  const [phase, setPhase] = useState<'idle' | 'progress' | 'done'>('idle');
  const [percent, setPercent] = useState(0);
  const rafRef = useRef<number | null>(null);
  const resetRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (resetRef.current !== null) window.clearTimeout(resetRef.current);
    };
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (phase !== 'idle') return;
    setPhase('progress');
    setPercent(0);
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setPercent(pct);

      if (pct >= 100) {
        setPhase('done');
        onConfirmAction();
        resetRef.current = window.setTimeout(() => {
          setPhase('idle');
          setPercent(0);
        }, 350);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  if (phase !== 'idle') {
    return (
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`relative flex w-full flex-col justify-center overflow-hidden rounded-full border border-emerald-400 bg-emerald-50 px-3 py-2 transition-all duration-300 dark:border-emerald-700 dark:bg-[#082118] ${className}`}
      >
        <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-slate-800 dark:text-emerald-50">
          <span className="truncate">
            {phase === 'done' ? 'Confirmed!' : progressLabel}
          </span>
          <span className="ml-2 shrink-0 text-emerald-700 dark:text-emerald-300">
            {percent}%
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-200/70 dark:bg-emerald-950">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-teal-400 transition-[width] duration-75"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex w-full items-center justify-center gap-2 transition-all duration-300 active:scale-[0.97] ${className}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
};

/**
 * 5. Velocity Tilt Slider:
 * Tilts the floating value badge and bar dynamically according to slide drag velocity.
 */
interface VelocityTiltSliderProps {
  min: number;
  max: number;
  step: number;
  value: number;
  formatValue: (val: number) => string;
  minLabel: string;
  maxLabel: string;
  badgeColorClass?: string;
  onChange: (nextVal: number) => void;
}

export const VelocityTiltSlider: React.FC<VelocityTiltSliderProps> = ({
  min,
  max,
  step,
  value,
  formatValue,
  minLabel,
  maxLabel,
  badgeColorClass = 'bg-emerald-700 text-white',
  onChange,
}) => {
  const [tiltDeg, setTiltDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const lastSampleRef = useRef<{ val: number; time: number }>({
    val: value,
    time: performance.now(),
  });
  const decayTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (decayTimerRef.current !== null) {
        window.clearTimeout(decayTimerRef.current);
      }
    };
  }, []);

  const handleRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVal = Number(e.target.value);
    const now = performance.now();
    const dt = Math.max(8, now - lastSampleRef.current.time);
    const dv = nextVal - lastSampleRef.current.val;
    const rangeSpan = Math.max(1, max - min);

    // Normalize velocity across slider span and map to [-16deg, +16deg]
    const normalizedVel = (dv / rangeSpan) * (1000 / dt);
    const nextTilt = Math.max(-16, Math.min(16, normalizedVel * 6.5));

    lastSampleRef.current = { val: nextVal, time: now };
    setTiltDeg(Number(nextTilt.toFixed(1)));
    setIsDragging(true);

    if (decayTimerRef.current !== null) {
      window.clearTimeout(decayTimerRef.current);
    }
    decayTimerRef.current = window.setTimeout(() => {
      setTiltDeg(0);
      setIsDragging(false);
    }, 160);

    onChange(nextVal);
  };

  const ratioPct = Math.max(
    0,
    Math.min(100, ((value - min) / Math.max(1, max - min)) * 100)
  );

  return (
    <div className="relative pt-6">
      {/* Velocity-tilted floating value badge */}
      <div
        className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 transition-transform duration-150 ease-out"
        style={{
          left: `calc(${ratioPct}% + ${8 - ratioPct * 0.16}px)`,
          transform: `translateX(-50%) rotate(${tiltDeg}deg) scale(${
            isDragging ? 1.08 : 1
          })`,
        }}
      >
        <span
          className={`inline-block rounded-lg px-2 py-0.5 text-[10px] font-extrabold shadow-sm ${badgeColorClass}`}
        >
          {formatValue(value)}
        </span>
      </div>

      {/* Range input with subtle velocity micro-tilt */}
      <div
        className="transition-transform duration-150 ease-out"
        style={{
          transform: `rotate(${(tiltDeg * 0.15).toFixed(2)}deg)`,
        }}
      >
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleRangeChange}
          onPointerUp={() => {
            setTiltDeg(0);
            setIsDragging(false);
          }}
          className="w-full cursor-pointer"
        />
      </div>

      <div className="mt-1 flex justify-between text-[10px] text-slate-400">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
};
