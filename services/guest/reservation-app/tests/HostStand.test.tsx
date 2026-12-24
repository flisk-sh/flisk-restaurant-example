// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { HostStand } from '../src/HostStand';
import type { Reservation } from '../src/api';

const api = vi.fn<typeof fetch>();
let reservations: Reservation[] = [];
let refusal: string | null = null;

beforeEach(() => {
  reservations = [];
  refusal = null;
  vi.stubGlobal('fetch', api);
  api.mockImplementation(async (url, init) => {
    if (init?.method === 'POST') {
      if (refusal) return Response.json({ error: refusal }, { status: 409 });
      const { guestName, partySize, time } = JSON.parse(String(init.body));
      reservations.push({ id: 'res_1', guestName, partySize, time, table: null, status: 'CONFIRMED' });
      return Response.json({ data: reservations[0] }, { status: 201 });
    }
    if (String(url).endsWith('/api/v1/floor')) return Response.json({ data: [{ id: 'T1', capacity: 4, server: 'Mara', status: 'open' }] });
    return Response.json({ data: reservations });
  });
});

afterEach(() => {
  cleanup();
  api.mockReset();
  vi.unstubAllGlobals();
});

const book = (name: string) => {
  fireEvent.change(screen.getByLabelText('Guest name'), { target: { value: name } });
  fireEvent.click(screen.getByRole('button', { name: 'Book' }));
};

test('books a party, lists it and clears the name', async () => {
  render(<HostStand />);
  book('Ada');
  expect(await screen.findByText('Booked Ada.')).toBeTruthy();
  expect(await screen.findByText('2 guests · 19:00 · no table')).toBeTruthy();
  await vi.waitFor(() => expect((screen.getByLabelText('Guest name') as HTMLInputElement).value).toBe(''));
});

test('shows why a booking was refused and keeps the name', async () => {
  refusal = 'unknown table';
  render(<HostStand />);
  book('Ada');
  expect(await screen.findByText('unknown table')).toBeTruthy();
  expect((screen.getByLabelText('Guest name') as HTMLInputElement).value).toBe('Ada');
});
