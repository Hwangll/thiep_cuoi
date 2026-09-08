import assert from 'node:assert/strict';
import {test} from 'node:test';
import {guestDatabaseError} from '../lib/guest-errors';

test('expected failures have actionable messages without database details',()=>{
  assert.match(guestDatabaseError({message:'TypeError: fetch failed',details:'getaddrinfo ENOTFOUND private.supabase.co'}),/địa chỉ Supabase/);
  assert.match(guestDatabaseError({code:'42703',message:'column guests.addressing does not exist'}),/migration/);
  assert.match(guestDatabaseError({code:'PGRST204',message:'addressing missing'}),/migration/);
  assert.match(guestDatabaseError({code:'42501',message:'secret detail'}),/quyền/);
  assert.match(guestDatabaseError({message:'Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY'}),/cấu hình/);
  assert.doesNotMatch(guestDatabaseError({message:'secret detail'}),/secret detail/);
});
