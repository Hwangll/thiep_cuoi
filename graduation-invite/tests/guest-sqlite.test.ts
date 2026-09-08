import assert from 'node:assert/strict';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import {openGuestDatabase, type GuestRecord} from '../lib/guest-sqlite';

const guest: GuestRecord = {id: 'existing-link', name: 'Nguyễn Anh', status: 'pending'};

test('local guests and addressing persist across connections with stable link IDs', () => {
  const directory = mkdtempSync(join(tmpdir(), 'wedding-guests-'));
  const path = join(directory, 'nested', 'guests.sqlite');
  try {
    const database = openGuestDatabase(path, [guest]);
    assert.deepEqual(database.list(), [guest]);
    database.update(guest.id, {name: 'Cô Lan', status: 'attending', addressing: {self: 'chúng cháu', guest: 'cô'}});
    database.close();
    const reopened = openGuestDatabase(path, [guest]);
    assert.deepEqual(reopened.find(guest.id), {id: guest.id, name: 'Cô Lan', status: 'attending', addressing: {self: 'chúng cháu', guest: 'cô'}});
    reopened.remove(guest.id);
    reopened.close();
    const afterDelete = openGuestDatabase(path, [guest]);
    assert.deepEqual(afterDelete.list(), []);
    assert.equal(afterDelete.find(guest.id), null);
    afterDelete.close();
  } finally {
    rmSync(directory, {recursive: true, force: true});
  }
});

test('prepared writes preserve SQL-like text, reject duplicate IDs and report missing updates', () => {
  const database = openGuestDatabase(':memory:');
  try {
    const sqlGuest = {...guest, name: "O'Brien'); DROP TABLE guests; --"};
    database.insert(sqlGuest);
    assert.deepEqual(database.find(guest.id), sqlGuest);
    assert.throws(() => database.insert(guest), /UNIQUE/);
    assert.throws(() => database.update('missing', guest), /not found/i);
    assert.deepEqual(database.list(), [sqlGuest]);
  } finally {
    database.close();
  }
});

test('failed initial seed rolls back all rows and can be retried', () => {
  const directory = mkdtempSync(join(tmpdir(), 'wedding-guests-'));
  const path = join(directory, 'guests.sqlite');
  try {
    assert.throws(() => openGuestDatabase(path, [guest, guest]), /UNIQUE/);
    const database = openGuestDatabase(path, [{...guest, name: 'Retry'}]);
    assert.deepEqual(database.list(), [{...guest, name: 'Retry'}]);
    database.close();
  } finally {
    rmSync(directory, {recursive: true, force: true});
  }
});

test('legacy local tables gain addressing without changing existing guests', () => {
  const directory = mkdtempSync(join(tmpdir(), 'wedding-guests-'));
  const path = join(directory, 'guests.sqlite');
  try {
    const legacy = new DatabaseSync(path);
    legacy.exec('CREATE TABLE guests (id TEXT PRIMARY KEY, name TEXT NOT NULL, status TEXT NOT NULL)');
    legacy.prepare('INSERT INTO guests VALUES (?, ?, ?)').run(guest.id, guest.name, guest.status);
    legacy.close();
    const database = openGuestDatabase(path, [{...guest, name: 'Seed must not overwrite'}, {...guest, id: 'new-seed'}]);
    assert.deepEqual(database.find(guest.id), guest);
    assert.deepEqual(database.find('new-seed'), {...guest, id: 'new-seed'});
    database.update(guest.id, {...guest, addressing: {guest: 'anh'}});
    assert.equal(database.find(guest.id)?.addressing?.guest, 'anh');
    database.update(guest.id, {...guest, status: 'attending'});
    assert.deepEqual(database.find(guest.id), {...guest, status: 'attending', addressing: {guest: 'anh'}});
    database.update(guest.id, {...guest, addressing: null});
    assert.deepEqual(database.find(guest.id), guest);
    assert.throws(() => database.update(guest.id, {...guest, addressing: {guest: '\u0000'}}), /Invalid guest addressing/);
    assert.deepEqual(database.find(guest.id), guest);
    database.close();
  } finally {
    rmSync(directory, {recursive: true, force: true});
  }
});
