import {mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {parseAddressing, type Addressing} from './addressing';

export type GuestRecord = {
  id: string;
  name: string;
  status: 'pending' | 'attending' | 'not-attending';
  addressing?: Addressing | null;
};

type GuestRow = {id: string; name: string; status: GuestRecord['status']; addressing: string | null};

function decodeGuest(row: GuestRow): GuestRecord {
  const {addressing, ...guest} = row;
  if (addressing === null) return guest;
  const parsed = parseAddressing(JSON.parse(addressing));
  if (parsed === null) throw new Error('Invalid addressing in local guest database');
  return {...guest, addressing: parsed};
}

function encodeAddressing(addressing: Addressing | null | undefined): string | null {
  if (addressing == null) return null;
  const parsed = parseAddressing(addressing);
  if (parsed === null) throw new Error('Invalid guest addressing');
  return JSON.stringify(parsed);
}

function initialize(database: DatabaseSync, seed: readonly GuestRecord[]) {
  database.exec('PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL;');
  database.exec('BEGIN IMMEDIATE');
  try {
    database.exec(`CREATE TABLE IF NOT EXISTS guests (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL CHECK(length(trim(name)) > 0),
      status TEXT NOT NULL CHECK(status IN ('pending', 'attending', 'not-attending')),
      addressing TEXT
    ); CREATE TABLE IF NOT EXISTS guest_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);`);
    const columns = database.prepare('PRAGMA table_info(guests)').all();
    if (!columns.some(column => column.name === 'addressing')) database.exec('ALTER TABLE guests ADD COLUMN addressing TEXT');
    const seeded = database.prepare("SELECT value FROM guest_meta WHERE key = 'initial_seed'").get();
    if (!seeded) {
      const existingIds = new Set(database.prepare('SELECT id FROM guests').all().map(row => row.id));
      const insert = database.prepare('INSERT INTO guests (id, name, status, addressing) VALUES (?, ?, ?, ?)');
      for (const guest of seed) {
        if (!existingIds.has(guest.id)) insert.run(guest.id, guest.name, guest.status, encodeAddressing(guest.addressing));
      }
      database.prepare("INSERT INTO guest_meta (key, value) VALUES ('initial_seed', '1')").run();
    }
    database.exec('COMMIT');
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }
}

/** Server-side SQLite store. Seeds are imported exactly once, including an empty seed. */
export function openGuestDatabase(path: string, seed: readonly GuestRecord[] = []) {
  if (path !== ':memory:') mkdirSync(dirname(path), {recursive: true, mode: 0o700});
  const database = new DatabaseSync(path);
  try {
    initialize(database, seed);
    const list = database.prepare('SELECT id, name, status, addressing FROM guests ORDER BY rowid');
    const find = database.prepare('SELECT id, name, status, addressing FROM guests WHERE id = ?');
    const insert = database.prepare('INSERT INTO guests (id, name, status, addressing) VALUES (?, ?, ?, ?)');
    const update = database.prepare('UPDATE guests SET name = ?, status = ?, addressing = ? WHERE id = ?');
    const updateWithoutAddressing = database.prepare('UPDATE guests SET name = ?, status = ? WHERE id = ?');
    const remove = database.prepare('DELETE FROM guests WHERE id = ?');
    return {
      list: (): GuestRecord[] => list.all().map(row => decodeGuest(row as GuestRow)),
      find: (id: string): GuestRecord | null => {
        const row = find.get(id);
        return row ? decodeGuest(row as GuestRow) : null;
      },
      insert: (guest: GuestRecord): void => {
        insert.run(guest.id, guest.name, guest.status, encodeAddressing(guest.addressing));
      },
      update: (id: string, guest: Omit<GuestRecord, 'id'>): void => {
        const result = guest.addressing === undefined
          ? updateWithoutAddressing.run(guest.name, guest.status, id)
          : update.run(guest.name, guest.status, encodeAddressing(guest.addressing), id);
        if (result.changes === 0) throw new Error('Guest not found');
      },
      remove: (id: string): void => { remove.run(id); },
      close: (): void => { database.close(); },
    };
  } catch (error) {
    database.close();
    throw error;
  }
}
