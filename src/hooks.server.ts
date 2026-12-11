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
	const { url } = event;
	const authenticated = isAuthenticated(event.cookies.get(SESSION_COOKIE));
	// A remote call's pathname comes from a client header, and a no-JS remote form posts to any page via `?/remote=`
	const remote = event.isRemoteRequest || url.searchParams.has('/remote');
	const publicPath = !remote && (url.pathname === LOGIN_PATH || url.pathname === ALEXA_PATH);

	if (authenticated && publicPath && url.pathname === LOGIN_PATH) redirect(303, '/');
	if (authenticated || publicPath) return resolve(event);

	// A plain response, not `error()`, so the 401 reaches `handleError` in `hooks.client.ts`
	if (remote || url.pathname.startsWith('/api/')) {
		return new Response('Unauthorized', { status: 401 });
	}
	redirect(303, LOGIN_PATH);
};
