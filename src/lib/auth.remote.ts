import { form } from '$app/server';
import { redirect } from '@sveltejs/kit';
import { endSession } from '#lib/server/auth.js';

export const logout = form(async () => {
	endSession();
	redirect(303, '/login');
});
