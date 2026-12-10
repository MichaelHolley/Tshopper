import { fail, redirect } from '@sveltejs/kit';
import {
	isLoginLocked,
	recordFailedLogin,
	startSession,
	verifyPassword
} from '#lib/server/auth.js';
import type { Actions } from './$types';

export const actions = {
	default: async ({ request }) => {
		if (isLoginLocked()) return fail(429, { error: 'Too many attempts, try again later' });

		const password = (await request.formData()).get('password');
		if (typeof password !== 'string' || !verifyPassword(password)) {
			recordFailedLogin();
			return fail(401, { error: 'Incorrect password' });
		}

		startSession();
		redirect(303, '/');
	}
} satisfies Actions;
