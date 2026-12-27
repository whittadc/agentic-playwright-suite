import { randomUUID } from 'node:crypto';
import { test as base, type APIRequestContext } from '@playwright/test';

// restful-booker's public demo admin, printed in its API docs.
export const admin = { username: 'admin', password: 'password123' };

// The data on restful-booker is shared, so every booking gets its own name.
function newBookingData() {
  return {
    firstname: `pw-${randomUUID()}`,
    lastname: 'Tester',
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2030-01-10', checkout: '2030-01-15' },
    additionalneeds: 'Breakfast',
  };
}

type BookingData = ReturnType<typeof newBookingData>;

type Booking = {
  id: number;
  data: BookingData; // what was sent
  createdBody: { bookingid: number; booking: BookingData }; // what came back
};

async function createBooking(request: APIRequestContext): Promise<Booking> {
  const data = newBookingData();
  const response = await request.post('/booking', { data });
  if (!response.ok()) {
    throw new Error(`Create booking failed: ${response.status()} ${await response.text()}`);
  }
  const createdBody = await response.json();
  return { id: createdBody.bookingid, data, createdBody };
}

async function getToken(request: APIRequestContext): Promise<string> {
  const response = await request.post('/auth', { data: admin });
  // A failed login also answers 200, so check that a token really came back.
  const { token } = await response.json();
  if (!token) {
    throw new Error(`No token: ${response.status()} ${await response.text()}`);
  }
  return token;
}

export const test = base.extend<{ authHeaders: { Cookie: string }; booking: Booking }>({
  // Headers that let a request change or delete a booking.
  authHeaders: async ({ request }, use) => {
    await use({ Cookie: `token=${await getToken(request)}` });
  },

  // A fresh booking for one test, deleted afterwards.
  booking: async ({ request, authHeaders }, use) => {
    const booking = await createBooking(request);
    await use(booking);

    const path = `/booking/${booking.id}`;
    // The test may have deleted it already (API-06).
    if ((await request.get(path)).status() === 404) return;
    const response = await request.delete(path, { headers: authHeaders });
    if (response.status() !== 201) {
      throw new Error(`Cleanup of ${path} failed: ${response.status()}`);
    }
  },
});

export { expect } from '@playwright/test';
