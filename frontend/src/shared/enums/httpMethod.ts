export const HttpMethod = { GET: 'GET', POST: 'POST', DELETE: 'DELETE' } as const;
export type HttpMethod = (typeof HttpMethod)[keyof typeof HttpMethod];
