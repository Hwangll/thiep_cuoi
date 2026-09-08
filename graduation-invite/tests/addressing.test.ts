import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildInviteShareMessage, invitationCopy, parseAddressing, resolveAddressing, splitGuestDisplayName, ADDRESSING_PRESETS } from '../lib/addressing';

test('legacy and public names stay intact with formal body defaults', () => {
  assert.equal(resolveAddressing('cô Lan').displayName, 'cô Lan');
  assert.equal(resolveAddressing().displayName, 'Quý khách');
  assert.equal(resolveAddressing('Lan', {}).displayName, 'Lan');
  assert.match(invitationCopy('Lan').invitation, /^Chúng tôi rất mong quý khách/);
});
test('two-way addressing keeps full name out of body and respects overrides', () => {
  const copy = invitationCopy(' Lan ', { self: ' Chúng cháu ', guest: ' cô ', opening: 'Kính mời' });
  assert.equal(copy.displayName, 'gia đình cô Lan');
  assert.equal(copy.invitation, 'Chúng cháu rất mong gia đình cô đến chung vui trong ngày thành hôn của Thành Nam & Quỳnh Anh.');
  assert.equal(copy.thanks, 'Sự hiện diện của gia đình cô là niềm vui và vinh hạnh đối với chúng cháu và gia đình.');
  assert.equal(resolveAddressing('Cô Lan', {guest:'cô'}).displayName, 'gia đình cô Lan');
  assert.equal(resolveAddressing('Lan', {guest:'cô',displayName:'Hai bác và gia đình'}).displayName, 'Hai bác và gia đình');
});
test('concrete presets and custom phrases resolve without guessing from names', () => {
  for (const preset of ADDRESSING_PRESETS) {
    assert.doesNotMatch(preset.guest, /\//);
    assert.match(resolveAddressing('Minh', preset).guest, new RegExp(`${preset.guest.toLowerCase()}$`));
  }
  for (const [name, guest, expected] of [
    ['Hùng', 'bác', 'gia đình bác Hùng'],
    ['', 'ông bà', 'gia đình ông bà'],
    ['Minh', 'anh', 'gia đình anh Minh'],
    ['An', 'bạn', 'bạn An'],
  ]) {
    assert.equal(resolveAddressing(name, {guest}).displayName, expected);
  }
  assert.equal(resolveAddressing('bác Hùng', {guest:'bác'}).displayName, 'gia đình bác Hùng');
  assert.equal(resolveAddressing('Gia đình bác Hùng', {guest:'bác'}).displayName, 'Gia đình bác Hùng');
});
test('family honorifics are separated from the guest name for the invitation heading', () => {
  assert.deepEqual(
    splitGuestDisplayName('gia đình bác Nguyễn Xuân Hoàng', 'gia đình bác'),
    { honorific: 'gia đình bác', name: 'Nguyễn Xuân Hoàng' },
  );
  assert.deepEqual(
    splitGuestDisplayName('Hai bác và gia đình', 'gia đình bác'),
    { honorific: null, name: 'Hai bác và gia đình' },
  );
});
test('server parser limits values, strips whitespace, rejects invalid shapes', () => {
  assert.deepEqual(parseAddressing({self:'  chúng   em  ', displayName:''}), {self:'chúng em'});
  for (const value of [null, [], 'x', {guest:3}, {self:'a'.repeat(81)}, {guest:'cô\nLan'}, {unexpected:'x'}]) assert.equal(parseAddressing(value), null);
});
test('prototype keys cannot bypass field validation', () => {
  assert.equal(parseAddressing({constructor:'oops'}), null);
});

test('share message uses the selected two-way addressing and invite link', () => {
  assert.equal(
    buildInviteShareMessage('Lan', {self:'chúng cháu',guest:'cô'}, 'https://thiepcuoi.vn/invite/lan'),
    'Cháu xin gửi cô Lan thiệp mời đám cưới của chúng cháu ạ.\nRất mong cô và gia đình đến chung vui cùng chúng cháu!\n\nhttps://thiepcuoi.vn/invite/lan',
  );
  assert.equal(
    buildInviteShareMessage('Cô Lan', {self:'chúng cháu',guest:'cô'}, '/invite/lan'),
    'Cháu xin gửi cô Lan thiệp mời đám cưới của chúng cháu ạ.\nRất mong cô và gia đình đến chung vui cùng chúng cháu!\n\n/invite/lan',
  );
  assert.equal(
    buildInviteShareMessage('An', {self:'chúng mình',guest:'bạn'}, '/invite/an'),
    'Mình gửi bạn An thiệp mời đám cưới của chúng mình nhé.\nRất mong bạn đến chung vui cùng chúng mình!\n\n/invite/an',
  );
});

test('share message respects display-name overrides and singular self-addressing', () => {
  assert.equal(
    buildInviteShareMessage('Lan', {self:'con',guest:'bác',displayName:'Hai bác và gia đình'}, '/invite/lan'),
    'Con xin gửi Hai bác và gia đình thiệp mời đám cưới của con ạ.\nRất mong Hai bác và gia đình đến chung vui cùng con!\n\n/invite/lan',
  );
  assert.equal(
    buildInviteShareMessage('Lan', {self:'chúng em',guest:'anh',displayName:'Gia đình anh Minh'}, '/invite/minh'),
    'Em xin gửi Gia đình anh Minh thiệp mời đám cưới của chúng em ạ.\nRất mong Gia đình anh Minh đến chung vui cùng chúng em!\n\n/invite/minh',
  );
});

test('all suggested self-addressing forms produce natural share-message subjects', () => {
  const cases = [
    ['cháu', 'cô', 'Cháu xin gửi cô Lan', 'cùng cháu!'],
    ['chúng cháu', 'cô', 'Cháu xin gửi cô Lan', 'cùng chúng cháu!'],
    ['con', 'bác', 'Con xin gửi bác Lan', 'cùng con!'],
    ['chúng con', 'bác', 'Con xin gửi bác Lan', 'cùng chúng con!'],
    ['em', 'anh', 'Em xin gửi anh Lan', 'cùng em!'],
    ['chúng em', 'anh', 'Em xin gửi anh Lan', 'cùng chúng em!'],
    ['mình', 'bạn', 'Mình gửi bạn Lan', 'cùng mình!'],
    ['chúng mình', 'bạn', 'Mình gửi bạn Lan', 'cùng chúng mình!'],
  ] as const;

  for (const [self, guest, opening, closing] of cases) {
    const message = buildInviteShareMessage('Lan', {self, guest}, '[link]');
    assert.match(message, new RegExp(`^${opening}`));
    assert.ok(message.includes(closing), `${self}: ${message}`);
  }
});

test('formal addressing stays plural and does not prefix a personal name with quý khách', () => {
  assert.equal(
    buildInviteShareMessage('Lý Văn Minh', {self:'chúng tôi',guest:'quý khách'}, '/invite/minh'),
    'Chúng tôi trân trọng gửi tới Lý Văn Minh thiệp mời đám cưới.\nRất mong quý khách đến chung vui cùng gia đình chúng tôi!\n\n/invite/minh',
  );
  assert.equal(
    buildInviteShareMessage('Lý Văn Minh', {self:'chúng cháu',guest:'quý khách'}, '/invite/minh'),
    'Cháu xin gửi Lý Văn Minh thiệp mời đám cưới của chúng cháu ạ.\nRất mong quý khách đến chung vui cùng chúng cháu!\n\n/invite/minh',
  );
});

test('every preset produces a complete message without duplicated generated honorifics', () => {
  for (const preset of ADDRESSING_PRESETS) {
    const message = buildInviteShareMessage('Lan', preset, '[link]');
    assert.ok(message.endsWith('[link]'), preset.label);
    assert.doesNotMatch(message, /gia đình gia đình|quý khách quý khách/iu);
    assert.doesNotMatch(message, /undefined|null/iu);
  }
});
