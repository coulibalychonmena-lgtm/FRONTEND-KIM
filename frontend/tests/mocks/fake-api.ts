/**
 * Serveur simulé RÉSERVÉ AUX TESTS (guide §8) : remplace `fetch` pour vérifier ce que l'écran envoie et affiche.
 * Il ne contient aucune donnée du Centre et n'est jamais importé par le code de l'application.
 */
import { vi } from 'vitest';

export interface FakeRequest { url: URL; method: string; headers: Headers; body: unknown }
export interface FakeResponse { status?: number; json?: unknown; headers?: Record<string, string> }
export type FakeRoute = (request: FakeRequest) => FakeResponse;

const API_PREFIX = '/api/v1';

export function installFakeApi(routes: Record<string, FakeRoute>) {
  const calls: FakeRequest[] = [];
  const fetchMock = vi.fn(async (input: Request | string, init?: RequestInit) => {
    const request = input instanceof Request ? input : new Request(input, init);
    const url = new URL(request.url);
    const text = request.method === 'GET' ? '' : await request.clone().text();
    const fake: FakeRequest = { url, method: request.method, headers: request.headers, body: text ? JSON.parse(text) : undefined };
    calls.push(fake);
    const route = routes[`${request.method} ${url.pathname.replace(API_PREFIX, '')}`];
    const result = route ? route(fake) : { status: 404, json: { error: { code: 'no_fake_route', message: '' } } };
    const status = result.status ?? 200;
    const hasBody = status !== 204 && result.json !== undefined;
    return new Response(hasBody ? JSON.stringify(result.json) : null, { status, headers: { 'Content-Type': 'application/json', ...result.headers } });
  });
  vi.stubGlobal('fetch', fetchMock);
  return { calls, fetchMock };
}
