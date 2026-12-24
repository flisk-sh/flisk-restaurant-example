import { expect, test } from 'bun:test';
import server from '../src/index';

const patch = (body: string) => server.fetch(new Request('http://localhost/api/v1/menu-items/item_1', {
  method: 'PATCH',
  headers: { 'content-type': 'application/json' },
  body,
}));

// None of these reach the database, so they need no Postgres.
test.each([
  ['malformed JSON', '{"available":'],
  ['null', 'null'],
  ['no value', '{}'],
  ['a string', '{"available":"false"}'],
])('changing an item rejects %s', async (_label, body) => {
  const response = await patch(body);
  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: 'available must be a boolean' });
});

test('answers the health check without the database', async () => {
  const response = await server.fetch(new Request('http://localhost/health'));
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ status: 'ok', service: 'menu-api' });
});

test.each([
  ['http://floor-app.flisk-restaurant-example.localhost', 'http://floor-app.flisk-restaurant-example.localhost'],
  ['http://localhost:3120', 'http://localhost:3120'],
  ['https://localhost.example.com', null],
])('answers %s with the allowed origin %s', async (origin, allowed) => {
  const response = await server.fetch(new Request('http://localhost/health', { headers: { origin } }));
  expect(response.headers.get('access-control-allow-origin')).toBe(allowed);
});
