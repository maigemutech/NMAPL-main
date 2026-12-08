import { cn } from '@/lib/utils';

type PropertyAvailabilityProps = {
  totalUnits: number;
  soldUnits: number;
  compact?: boolean;
};

const MAX_VISUAL_UNITS = 40;

export function PropertyAvailability({
  totalUnits,
  soldUnits,
  compact = false,
}: PropertyAvailabilityProps) {
  const availableUnits = totalUnits - soldUnits;
  const visualUnitCount = Math.min(totalUnits, MAX_VISUAL_UNITS);
  const visualSoldCount = totalUnits <= MAX_VISUAL_UNITS
    ? soldUnits
    : soldUnits === 0
      ? 0
      : availableUnits === 0
        ? visualUnitCount
        : Math.min(
          visualUnitCount - 1,
          Math.max(1, Math.round((soldUnits / totalUnits) * visualUnitCount))
        );

  return (
    <div
      role="group"
      className={cn(
        'space-y-4',
        compact ? 'space-y-3' : 'border border-brand-line bg-white p-5 md:p-6'
      )}
      aria-label={`Inventory: ${availableUnits} available and ${soldUnits} sold, out of ${totalUnits} units`}
    >
      {!compact && (
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xs uppercase tracking-[0.12em] font-bold text-brand-ink/60">
            Availability at a glance
          </h2>
          <span className={cn(
            'text-xs uppercase tracking-[0.12em] font-bold',
            availableUnits > 0 ? 'text-emerald-700' : 'text-red-700'
          )}>
            {availableUnits > 0 ? 'Available' : 'Sold out'}
          </span>
        </div>
      )}

      {!compact && (
        <div
          role="img"
          aria-label={`${soldUnits} sold, ${availableUnits} available`}
          className="grid grid-cols-8 gap-2 sm:grid-cols-10"
        >
          {Array.from({ length: visualUnitCount }, (_, index) => {
            const isSold = index < visualSoldCount;
            return (
              <span
                key={index}
                title={isSold ? 'Sold' : 'Available'}
                className={cn(
                  'aspect-square rounded-sm border',
                  isSold
                    ? 'border-red-200 bg-red-500'
                    : 'border-emerald-200 bg-emerald-500'
                )}
              />
            );
          })}
        </div>
      )}

      {compact ? (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-brand-ink/70">
          <span>
            Available <strong className="text-brand-ink">{availableUnits} / {totalUnits}</strong>
          </span>
          <span>
            Sold <strong className="text-brand-ink">{soldUnits}</strong>
          </span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
          <span className="flex items-center gap-2 text-brand-ink/70">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            Available <strong className="text-brand-ink">{availableUnits} / {totalUnits}</strong>
          </span>
          <span className="flex items-center gap-2 text-brand-ink/70">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-red-500" />
            Sold <strong className="text-brand-ink">{soldUnits}</strong>
          </span>
        </div>
      )}

      {!compact && totalUnits > MAX_VISUAL_UNITS && (
        <p className="text-xs text-brand-ink/55">
          Large inventory is summarized proportionally.
        </p>
      )}
      {!compact && totalUnits <= MAX_VISUAL_UNITS && (
        <p className="text-xs text-brand-ink/55">
          Each tile represents one unit. Applications do not reserve specific units.
        </p>
      )}
    </div>
  );
}