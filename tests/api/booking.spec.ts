import { admin, expect, test } from '../../fixtures/api';

test('API-01: the demo admin gets a token', async ({ request }) => {
  const response = await request.post('/auth', { data: admin });

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ token: expect.stringMatching(/.+/) });
});

test('API-02: a wrong password gets no token', async ({ request }) => {
  const response = await request.post('/auth', {
    data: { ...admin, password: 'wrong-password' },
  });

  // restful-booker answers 200 here, not 401; the body says what happened.
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ reason: 'Bad credentials' });
});

test('API-03: a created booking can be read back by id', async ({ request, booking }) => {
  expect(booking.createdBody).toEqual({ bookingid: expect.any(Number), booking: booking.data });

  const response = await request.get(`/booking/${booking.id}`);

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual(booking.data);
});

test('API-04: a booking can be updated with a token', async ({ request, booking, authHeaders }) => {
  const changes = { ...booking.data, totalprice: 999, depositpaid: false };

  const response = await request.put(`/booking/${booking.id}`, {
    headers: authHeaders,
    data: changes,
  });

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual(changes);
  const after = await request.get(`/booking/${booking.id}`);
  expect(await after.json()).toEqual(changes);
});

test('API-05: a booking cannot be updated without a token', async ({ request, booking }) => {
  const response = await request.put(`/booking/${booking.id}`, {
    data: { ...booking.data, totalprice: 999 },
  });

  expect(response.status()).toBe(403);
  expect(await response.text()).toBe('Forbidden');
  const after = await request.get(`/booking/${booking.id}`);
  expect(await after.json()).toEqual(booking.data);
});

test('API-06: a booking can be deleted with a token', async ({ request, booking, authHeaders }) => {
  const response = await request.delete(`/booking/${booking.id}`, { headers: authHeaders });

  // restful-booker answers a successful delete with 201 Created.
  expect(response.status()).toBe(201);
  const after = await request.get(`/booking/${booking.id}`);
  expect(after.status()).toBe(404);
});

test('API-07: a booking has exactly the expected fields and types', async ({ request, booking }) => {
  const response = await request.get(`/booking/${booking.id}`);

  expect(response.status()).toBe(200);
  const isoDate = expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/);
  // toEqual also fails on any field that is not listed here.
  expect(await response.json()).toEqual({
    firstname: expect.any(String),
    lastname: expect.any(String),
    totalprice: expect.any(Number),
    depositpaid: expect.any(Boolean),
    bookingdates: { checkin: isoDate, checkout: isoDate },
    additionalneeds: expect.any(String),
  });
});

test('API-08: a booking can be found by first name', async ({ request, booking }) => {
  const response = await request.get('/booking', {
    params: { firstname: booking.data.firstname },
  });

  expect(response.status()).toBe(200);
  // The first name is unique, so the search returns this booking and no other.
  expect(await response.json()).toEqual([{ bookingid: booking.id }]);
});
