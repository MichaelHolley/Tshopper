import type { HandleClientError } from '@sveltejs/kit/hooks';

/** Sends the browser to the login page once the session has expired or the password has changed. */
export const handleError: HandleClientError = ({ kind, error }) => {
	if (kind === 'app' && error.status === 401) location.assign('/login');
};
