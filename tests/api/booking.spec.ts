import { test, expect, type APIRequestContext } from '@playwright/test';

// restful-booker is a public practice API. Its admin credentials are published in the API docs:
// https://restful-booker.herokuapp.com/apidoc/index.html
const ADMIN = { username: 'admin', password: 'password123' };

const newBooking = () => ({
  firstname: 'Anna',
  lastname: `QA-${Date.now()}`,
  totalprice: 150,
  depositpaid: true,
  bookingdates: { checkin: '2027-03-01', checkout: '2027-03-05' },
  additionalneeds: 'Breakfast',
});

async function token(request: APIRequestContext): Promise<string> {
  const res = await request.post('/auth', { data: ADMIN });
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(body.token, 'auth must return a token').toBeTruthy();
  return body.token;
}

async function create(request: APIRequestContext, data = newBooking()) {
  const res = await request.post('/booking', { data });
  expect(res.status()).toBe(200);
  const body = await res.json();
  return { id: body.bookingid as number, body };
}

test.describe('Booking API', () => {
  test('health check responds', async ({ request }) => {
    const res = await request.get('/ping');
    expect(res.status()).toBe(201);
  });

  test('create a booking returns it with an id', async ({ request }) => {
    const data = newBooking();
    const { id, body } = await create(request, data);
    expect(id).toBeGreaterThan(0);
    expect(body.booking).toEqual(data);
  });

  test('get a created booking by id', async ({ request }) => {
    const data = newBooking();
    const { id } = await create(request, data);
    const res = await request.get(`/booking/${id}`);
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(data);
  });

  test('filter bookings by name finds the created one', async ({ request }) => {
    const data = newBooking();
    const { id } = await create(request, data);
    const res = await request.get('/booking', { params: { firstname: data.firstname, lastname: data.lastname } });
    expect(res.status()).toBe(200);
    const ids = (await res.json()).map((b: { bookingid: number }) => b.bookingid);
    expect(ids).toContain(id);
  });

  test('full update with a token changes the booking', async ({ request }) => {
    const { id } = await create(request);
    const updated = { ...newBooking(), firstname: 'Maria', totalprice: 200 };
    const res = await request.put(`/booking/${id}`, {
      data: updated,
      headers: { Cookie: `token=${await token(request)}` },
    });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(updated);
  });

  test('partial update changes only the sent fields', async ({ request }) => {
    const data = newBooking();
    const { id } = await create(request, data);
    const res = await request.patch(`/booking/${id}`, {
      data: { totalprice: 99 },
      headers: { Cookie: `token=${await token(request)}` },
    });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ ...data, totalprice: 99 });
  });

  test('update without a token is forbidden and changes nothing', async ({ request }) => {
    const data = newBooking();
    const { id } = await create(request, data);
    const res = await request.put(`/booking/${id}`, { data: { ...data, firstname: 'Hacker' } });
    expect(res.status()).toBe(403);
    const after = await (await request.get(`/booking/${id}`)).json();
    expect(after.firstname).toBe(data.firstname);
  });

  test('auth with a wrong password gives no token', async ({ request }) => {
    const res = await request.post('/auth', { data: { ...ADMIN, password: 'wrong' } });
    const body = await res.json();
    expect(body.token).toBeUndefined();
    expect(body.reason).toBe('Bad credentials');
  });

  test('delete removes the booking', async ({ request }) => {
    const { id } = await create(request);
    const res = await request.delete(`/booking/${id}`, {
      headers: { Cookie: `token=${await token(request)}` },
    });
    expect(res.status()).toBe(201);
    expect((await request.get(`/booking/${id}`)).status()).toBe(404);
  });

  test('get a booking that does not exist returns 404', async ({ request }) => {
    const res = await request.get('/booking/999999999');
    expect(res.status()).toBe(404);
  });
});
