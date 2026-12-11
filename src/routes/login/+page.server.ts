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
		// Awaiting the body between the lock check and recordFailedLogin would let concurrent guesses all pass the check
		const password = (await request.formData()).get('password');
		if (isLoginLocked()) return fail(429, { error: 'Too many attempts, try again later' });
		if (typeof password !== 'string' || !verifyPassword(password)) {
			recordFailedLogin();
			return fail(401, { error: 'Incorrect password' });
		}

		startSession();
		redirect(303, '/');
	}
} satisfies Actions;
