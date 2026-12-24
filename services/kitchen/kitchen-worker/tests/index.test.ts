import { expect, test } from 'bun:test';
import { scoreTicketAging } from '../src/index';

test.each([
  [0, 'NORMAL'],
  [8, 'NORMAL'],
  [9, 'WATCH'],
  [13, 'WATCH'],
  [14, 'EXPEDITE'],
])('a ticket that waited %i minutes is %s', (elapsedMinutes, urgency) => {
  expect(scoreTicketAging({ id: 'tkt_1', table: 'T1', elapsedMinutes })).toMatchObject({ id: 'tkt_1', table: 'T1', urgency });
});
