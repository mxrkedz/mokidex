'use server';

import { isCollectionKey } from '@/lib/collections';
import { getBestOffer } from '@/lib/marketplace';

/** Best standing offer for one token, in RON. Null when there is none. */
export async function fetchBestOffer(collection: string, tokenId: string) {
  if (!isCollectionKey(collection) || !/^\d{1,40}$/.test(tokenId)) return null;
  return getBestOffer(collection, tokenId);
}
