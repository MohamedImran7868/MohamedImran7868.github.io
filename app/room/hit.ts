import type { ThingName } from '~/content/types';

/** Something in the room under the pointer. */
export type Hit = { name: ThingName } | { name: 'case' | 'skill'; index: number };

export const isSameHit = (a: Hit, b: Hit) => a.name === b.name && ('index' in a ? 'index' in b && a.index === b.index : true);
