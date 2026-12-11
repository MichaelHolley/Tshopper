import * as preferences from '#lib/server/preferences.js';
import type { LayoutServerLoad } from './$types';

/** Resolves the opening list before first paint, so the app never flashes Unassigned first. */
export const load: LayoutServerLoad = async () => {
	const { defaultStoreId } = await preferences.getPreferences();
	return { defaultStoreId };
};
