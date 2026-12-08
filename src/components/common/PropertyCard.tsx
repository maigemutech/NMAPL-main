import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getPropertyInventory } from '@/lib/propertyInventory';
import { PropertyAvailability } from '@/components/common/PropertyAvailability';

type PropertyCardData = {
  id: string;
  title: string;
  estate?: string;
  category?: string;
  images?: string[];
  price?: number;
  status?: 'available' | 'pending' | 'sold';
  totalUnits?: number;
  soldUnits?: number;
};

type PropertyCardProps = {
  property: PropertyCardData;
};

export function PropertyCard({ property }: PropertyCardProps) {
  const inventory = getPropertyInventory(property);

  return (
    <article className="group h-full border border-brand-line bg-white">
      <Link to={`/properties/${property.id}`} className="flex h-full flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-brand-muted">
          {property.images?.[0] ? (
            <>
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-brand-ink/50">
                <Building2 size={28} aria-hidden="true" />
                <span className="text-sm">Property image unavailable</span>
              </div>
              <img
                src={property.images[0]}
                alt={property.title}
                loading="lazy"
                decoding="async"
                onError={(event) => { event.currentTarget.style.display = 'none'; }}
                className="relative z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-brand-ink/50">
              <Building2 size={28} aria-hidden="true" />
              <span className="text-sm">Property image coming soon</span>
            </div>
          )}
          {property.estate && (
            <div className="absolute left-4 top-4">
              <Badge variant="outline" className="border-white/70 bg-white/95 text-xs font-bold text-brand-ink">
                {property.estate}
              </Badge>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5 md:p-6">
          {property.category && (
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-brand-ink/60">
              {property.category}
            </p>
          )}
          <h2 className="mb-5 text-xl font-serif font-bold text-brand-ink transition-colors group-hover:text-brand-gold md:text-2xl">
            {property.title}
          </h2>
          <div className="mt-auto space-y-3 border-t border-brand-line pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-brand-ink/65">Price</span>
              <span className="text-lg font-serif font-bold text-brand-ink">
                {property.price != null ? `₦${property.price.toLocaleString()}` : 'Contact for price'}
              </span>
            </div>
            {inventory ? (
              <PropertyAvailability
                compact
                totalUnits={inventory.totalUnits}
                soldUnits={inventory.soldUnits}
              />
            ) : (
              <div className="flex items-center justify-between text-sm text-brand-ink/65">
                <span>Availability</span>
                <span className="font-semibold text-brand-ink">Confirming</span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
