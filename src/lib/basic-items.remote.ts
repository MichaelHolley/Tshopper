import { query, command } from '$app/server';
import { z } from 'zod';
import * as shopping from '#lib/server/shopping.js';

export const getStoreCatalog = query(z.string(), async (storeId) => {
	return shopping.getStoreCatalog(storeId);
});

export const addBasicItem = command(
	z.object({ storeId: z.string(), name: z.string() }),
	async ({ storeId, name }) => {
		await shopping.addBasicItems(storeId, [name]);
		void getStoreCatalog(storeId).refresh();
	}
);

export const deleteBasicItem = command(
	z.object({ id: z.string(), storeId: z.string() }),
	async ({ id, storeId }) => {
		await shopping.deleteBasicItem(id, storeId);
		void getStoreCatalog(storeId).refresh();
	}
);

export const deleteHistoryEntry = command(
	z.object({ id: z.string(), storeId: z.string() }),
	async ({ id, storeId }) => {
		await shopping.deleteHistoryEntry(id);
		void getStoreCatalog(storeId).refresh();
	}
);
