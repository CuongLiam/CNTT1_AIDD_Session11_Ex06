import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

function localIsoDate(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

test('hủy lịch trong tương lai thì được', async () => {
  assert.equal((await app.book({date: '2099-04-01', title: 'Họp tương lai'})).status, 201);
  const created = (await app.listBookings()).find((b) => b.title === 'Họp tương lai');
  const res = await app.api(`/api/bookings/${created.id}/cancel`, 'PATCH');
  assert.equal(res.status, 200);
  const afterCancel = (await app.listBookings()).find((b) => b.id === created.id);
  assert.equal(afterCancel.status, 'cancelled');
});

test('hủy lịch đã bắt đầu hoặc đã qua bị từ chối 409, lịch vẫn booked', async () => {
  assert.equal((await app.book({date: '2020-01-01', title: 'Họp đã qua'})).status, 201);
  const created = (await app.listBookings()).find((b) => b.title === 'Họp đã qua');
  const res = await app.api(`/api/bookings/${created.id}/cancel`, 'PATCH');
  assert.equal(res.status, 409);
  const afterCancel = (await app.listBookings()).find((b) => b.id === created.id);
  assert.equal(afterCancel.status, 'booked');
});

test('hủy các buổi còn lại chỉ hủy những buổi chưa bắt đầu', async () => {
  const yesterday = localIsoDate(-1);
  const createdRes = await app.api('/api/bookings/weekly', 'POST', {
    roomId: 1,
    owner: 'Nam',
    title: 'Chuỗi họp tuần',
    date: yesterday,
    startTime: '09:00',
    endTime: '10:00',
    repeatWeeks: 2,
  });
  assert.equal(createdRes.status, 201);
  const items = (await app.listBookings())
    .filter((b) => b.title === 'Chuỗi họp tuần')
    .sort((a, b) => a.date.localeCompare(b.date));
  assert.equal(items.length, 2);

  const res = await app.api(`/api/bookings/${items[0].id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(res.status, 200);

  const updated = (await app.listBookings()).filter((b) => b.title === 'Chuỗi họp tuần');
  const pastItem = updated.find((b) => b.id === items[0].id);
  const futureItem = updated.find((b) => b.id === items[1].id);
  assert.equal(pastItem.status, 'booked');
  assert.equal(futureItem.status, 'cancelled');
});
