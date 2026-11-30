export const AppRoute = { HOME: '/', WRAPPED: '/wrapped/:id', NOT_FOUND: '*' } as const;
export type AppRoute = (typeof AppRoute)[keyof typeof AppRoute];

/** Name of the `:id` segment of `AppRoute.WRAPPED`. */
export const WRAPPED_ID_PARAM = 'id';

export function wrappedPath(id: string): string {
	return AppRoute.WRAPPED.replace(`:${WRAPPED_ID_PARAM}`, encodeURIComponent(id));
}
