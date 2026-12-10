import { redirect } from '@sveltejs/kit';
import type { Handle, ServerInit } from '@sveltejs/kit/hooks';
import { building, dev } from '$app/env';
import { SESSION_COOKIE, isAuthenticated } from '#lib/server/auth.js';
import { runMigrations } from '#lib/server/db/migrate.js';

const LOGIN_PATH = '/login';
/** Verifies Amazon's request signature itself, so it never carries a session cookie. */
const ALEXA_PATH = '/api/alexa';

/** Dev keeps migrations manual (`pnpm db:migrate`) so a local database is never touched by surprise. */
export const init: ServerInit = async () => {
	if (!building && !dev) await runMigrations();
};

export const handle: Handle = async ({ event, resolve }) => {
	const { pathname } = event.url;
	const authenticated = isAuthenticated(event.cookies.get(SESSION_COOKIE));
	const onLogin = pathname === LOGIN_PATH && !event.isRemoteRequest;

	if (authenticated && onLogin) redirect(303, '/');
	if (authenticated || onLogin || pathname === ALEXA_PATH) return resolve(event);

	// A plain response, not `error()`, so the 401 reaches `handleError` in `hooks.client.ts`
	if (event.isRemoteRequest || pathname.startsWith('/api/')) {
		return new Response('Unauthorized', { status: 401 });
	}
	redirect(303, LOGIN_PATH);
};
