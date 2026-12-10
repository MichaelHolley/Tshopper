import { query, command } from '$app/server';
import { z } from 'zod';
import * as preferences from '#lib/server/preferences.js';

export const getPreferences = query(async () => {
	return preferences.getPreferences();
});

export const setDefaultStore = command(z.string().nullable(), async (storeId) => {
	await preferences.setDefaultStore(storeId);
	void getPreferences().refresh();
});
