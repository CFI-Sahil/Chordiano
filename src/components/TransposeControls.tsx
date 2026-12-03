interface TransposeControlsProps {
  offset: number;
  capoFret: number;
  isScrolling: boolean;
  scrollSpeed: number;
  onDecrementTranspose: () => void;
  onIncrementTranspose: () => void;
  onResetTranspose: () => void;
  onDecrementCapo: () => void;
  onIncrementCapo: () => void;
  onToggleAutoscroll: () => void;
  onDecreaseSpeed: () => void;
  onIncreaseSpeed: () => void;
}

export function TransposeControls({
  offset,
  capoFret,
  isScrolling,
  scrollSpeed,
  onDecrementTranspose,
  onIncrementTranspose,
  onResetTranspose,
  onDecrementCapo,
  onIncrementCapo,
  onToggleAutoscroll,
  onDecreaseSpeed,
  onIncreaseSpeed,
}: TransposeControlsProps) {
  const formattedOffset = offset > 0 ? `+${offset}` : `${offset}`;

  return (
    <aside
      aria-label="Playback and transpose controls"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-4"
    >
      <div className="pointer-events-auto mx-auto flex max-w-3xl flex-col gap-2 rounded-2xl border border-outline-variant bg-surface-container-lowest p-2.5 shadow-lg">
        {/* Top Row: Autoscroll + Speed Stepper + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleAutoscroll}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              isScrolling
                ? 'bg-secondary text-on-secondary'
                : 'bg-primary text-on-primary hover:bg-primary-container'
            }`}
          >
            {isScrolling ? (
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
              </svg>
            ) : (
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
            <span>{isScrolling ? 'Pause' : 'Autoscroll'}</span>
          </button>

          <div className="flex items-center gap-2">
            {offset !== 0 && (
              <button
                type="button"
                onClick={onResetTranspose}
                className="inline-flex min-h-[36px] items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-3 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container"
              >
                Reset
              </button>
            )}

            <div className="flex items-center gap-1 rounded-full bg-surface-container px-2 py-1">
              <button
                type="button"
                onClick={onDecreaseSpeed}
                aria-label="Decrease autoscroll speed"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-on-surface transition-colors hover:bg-surface-container-high"
              >
                −
              </button>
              <span className="px-1 text-xs font-semibold tabular-nums text-on-surface">
                {scrollSpeed.toFixed(1)}x
              </span>
              <button
                type="button"
                onClick={onIncreaseSpeed}
                aria-label="Increase autoscroll speed"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-on-surface transition-colors hover:bg-surface-container-high"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Row: Transpose & Capo Steppers */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center justify-between rounded-full border border-outline-variant bg-surface-container-low px-2.5 py-1">
            <span className="text-xs font-semibold text-on-surface-variant">Transpose</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onDecrementTranspose}
                aria-label="Transpose down"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-base font-bold text-on-surface transition-colors hover:bg-surface-container-high"
              >
                −
              </button>
              <span
                data-testid="transpose-offset"
                className="min-w-[26px] text-center font-mono text-[13px] font-bold tabular-nums text-primary"
              >
                {formattedOffset}
              </span>
              <button
                type="button"
                onClick={onIncrementTranspose}
                aria-label="Transpose up"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-base font-bold text-on-surface transition-colors hover:bg-surface-container-high"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-full border border-outline-variant bg-surface-container-low px-2.5 py-1">
            <span className="text-xs font-semibold text-on-surface-variant">Capo</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onDecrementCapo}
                aria-label="Decrease capo fret"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-base font-bold text-on-surface transition-colors hover:bg-surface-container-high"
              >
                −
              </button>
              <span
                data-testid="capo-value"
                className="min-w-[26px] text-center font-mono text-[13px] font-bold tabular-nums text-on-surface"
              >
                {capoFret}
              </span>
              <button
                type="button"
                onClick={onIncrementCapo}
                aria-label="Increase capo fret"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-base font-bold text-on-surface transition-colors hover:bg-surface-container-high"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
