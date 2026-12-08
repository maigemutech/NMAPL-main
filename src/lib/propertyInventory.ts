import type { PropertyStatus } from '@/types';

export interface PropertyInventory {
  totalUnits: number;
  soldUnits: number;
  availableUnits: number;
}

type PropertyInventorySource = {
  totalUnits?: unknown;
  soldUnits?: unknown;
  status?: PropertyStatus;
};

export function getPropertyInventory(property: PropertyInventorySource): PropertyInventory | null {
  const { totalUnits, soldUnits, status } = property;

  if (totalUnits === undefined && soldUnits === undefined) {
    if (status !== 'sold') return null;

    const legacyTotal = 1;
    const legacySold = 1;
    return {
      totalUnits: legacyTotal,
      soldUnits: legacySold,
      availableUnits: legacyTotal - legacySold,
    };
  }

  if (
    typeof totalUnits !== 'number' ||
    !Number.isSafeInteger(totalUnits) ||
    totalUnits < 1 ||
    typeof soldUnits !== 'number' ||
    !Number.isSafeInteger(soldUnits) ||
    soldUnits < 0 ||
    soldUnits > totalUnits ||
    (status === 'sold' && soldUnits !== totalUnits) ||
    (status !== 'sold' && soldUnits === totalUnits)
  ) {
    return null;
  }

  return {
    totalUnits,
    soldUnits,
    availableUnits: totalUnits - soldUnits,
  };
}
