import { query, command } from '$app/server';
import { z } from 'zod';
import { changes } from '#lib/server/events.js';
import * as shopping from '#lib/server/shopping.js';
import { getStoreCatalog } from '#lib/basic-items.remote.js';

const storeId = z.string().nullable();

/**
 * The app's only live query, covering every store: each one holds a connection open, and
 * browsers cap HTTP/1.1 at six per origin across all tabs.
 */
export const getItems = query.live(async function* () {
	yield await shopping.listAllItems();
	for await (const _ of changes()) {
		yield await shopping.listAllItems();
	}
});

export const addItem = command(
	z.object({ item: z.string(), quantity: z.string(), storeId }),
	async ({ item, quantity, storeId }) => {
		await shopping.addItem(item, quantity, storeId);
		if (storeId !== null) void getStoreCatalog(storeId).refresh();
	}
);

export const updateItem = command(
	z.object({ id: z.string(), item: z.string(), quantity: z.string() }),
	async ({ id, item, quantity }) => {
		await shopping.updateItem(id, item, quantity);
	}
);

export const checkItem = command(z.string(), async (id) => {
	await shopping.checkItem(id);
});

export const uncheckItem = command(z.string(), async (id) => {
	await shopping.uncheckItem(id);
});

export const deleteItem = command(z.string(), async (id) => {
	await shopping.deleteItem(id);
});

export const clearChecked = command(storeId, async (storeId) => {
	await shopping.clearChecked(storeId);
});

export const reorderItems = command(
	z.object({ orderedIds: z.array(z.string()), storeId }),
	async ({ orderedIds, storeId }) => {
		await shopping.reorderItems(orderedIds, storeId);
	}
);

export const moveItem = command(
	z.object({ id: z.string(), targetStoreId: storeId }),
	async ({ id, targetStoreId }) => {
		await shopping.moveItem(id, targetStoreId);
	}
);
