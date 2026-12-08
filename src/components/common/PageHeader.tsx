import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type PageHeaderProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  metric?: {
    label: string;
    value: ReactNode;
  };
  className?: string;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  metric,
  className,
}: PageHeaderProps) {
  return (
    <section className={cn('px-6 md:px-12 py-16 md:py-24 border-b border-brand-line bg-brand-muted', className)}>
      <div className="max-w-screen-2xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-end gap-8 md:gap-12">
        <div className={cn('w-full', metric ? 'max-w-2xl' : 'max-w-4xl')}>
          <span className="text-xs uppercase tracking-[0.2em] text-brand-ink/60 mb-6 block font-bold">
            {eyebrow}
          </span>
          <h1 className="text-5xl md:text-7xl font-serif font-bold leading-[0.98] tracking-tight text-brand-ink">
            {title}
          </h1>
          {description && (
            <p className="mt-8 text-base md:text-lg text-brand-ink/75 leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {metric && (
          <div className="flex flex-col gap-3 md:items-end md:text-right">
            <span className="text-xs uppercase tracking-[0.15em] text-brand-ink/60 font-bold">
              {metric.label}
            </span>
            <span className="text-5xl font-serif font-bold leading-none text-brand-gold">
              {metric.value}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
