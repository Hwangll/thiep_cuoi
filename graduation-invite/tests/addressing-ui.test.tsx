import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import InvitePageShell from '../components/InvitePageShell';
import { invitationCopy } from '../lib/addressing';

test('cover and all invitation sections use resolved guest copy safely', () => {
  const addressing = {self:'chúng cháu',guest:'cô',opening:'Kính mời',displayName:'Cô Lan <script>alert(1)</script>'};
  const copy = invitationCopy('Lan',addressing);
  const experience = InvitePageShell({guestName:'Lan',addressing});
  const cover = renderToStaticMarkup(experience);
  const body = renderToStaticMarkup(experience.props.children);
  assert.match(cover,/Kính mời/);
  assert.match(cover,/Cô Lan &lt;script&gt;/);
  assert.match(cover,/&lt;script&gt;/);
  assert.doesNotMatch(cover,/<script>/);
  for (const phrase of [copy.invitation,copy.message,copy.thanks,copy.location,copy.details]) {
    assert.ok(body.includes(phrase.replaceAll('&','&amp;')),phrase);
  }
  assert.doesNotMatch(body,/chúng mình|của bạn|gặp bạn/);

  const familyCover = renderToStaticMarkup(
    InvitePageShell({guestName:'Lan',addressing:{self:'chúng cháu',guest:'cô',opening:'Kính mời'}}),
  );
  assert.match(familyCover,/gia đình cô/);
  assert.match(familyCover,/>Lan<\/h1>/);
});
