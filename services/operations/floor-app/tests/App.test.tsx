// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const soup = { id: 'item_1', course: 'starters', name: 'Soup', price: 9, station: 'hot', dietary: [], available: true, remaining: 4 };
const view = (available: boolean) => ({
  data: {
    floor: {
      tables: [{ id: 'T1', capacity: 4, server: 'Mara', status: 'seated', covers: 3, turnMinutes: 12 }],
      totals: { seated: 1, holds: 0, covers: 3 },
    },
    menu: { items: [{ ...soup, available }], unavailable: [] },
  },
});
const api = vi.fn<typeof fetch>();

beforeEach(() => {
  // GSAP's ScrollTrigger needs matchMedia and scrollTo, which jsdom does not have.
  vi.stubGlobal('matchMedia', () => ({ matches: false, addListener() {}, removeListener() {} }));
  vi.stubGlobal('scrollTo', () => {});
  vi.stubGlobal('fetch', api);
});

afterEach(() => {
  cleanup();
  api.mockReset();
  vi.unstubAllGlobals();
});

test('shows the floor and takes an item off the menu', async () => {
  const { App } = await import('../src/App');
  let available = true;
  api.mockImplementation(async (url, init) => {
    if (init?.method === 'PATCH') {
      ({ available } = JSON.parse(String(init.body)));
      return Response.json({ data: { ...soup, available } });
    }
    if (String(url).endsWith('/api/guest-management')) return Response.json({ data: { summary: { waitlisted: 2 } } });
    return Response.json(view(available));
  });
  render(<App />);
  expect(await screen.findByText(/1 seated, 0 on hold, 3 covers on the floor, 2 waiting/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: '86 it' }));
  expect(await screen.findByRole('button', { name: 'Back on' })).toBeTruthy();
  const patched = api.mock.calls.find(([, init]) => init?.method === 'PATCH');
  expect(String(patched?.[0])).toMatch(/\/api\/v1\/menu-items\/item_1$/);
});

test('says so when menu-api is down', async () => {
  const { App } = await import('../src/App');
  api.mockResolvedValue(Response.json({ error: 'database unavailable' }, { status: 503 }));
  render(<App />);
  expect((await screen.findByRole('alert')).textContent).toBe('database unavailable');
});
