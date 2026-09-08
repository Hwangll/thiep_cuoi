import { coupleNames } from './wedding';

export type Addressing = { self?: string; guest?: string; opening?: string; displayName?: string };
export const ADDRESSING_DEFAULTS = { self: 'chúng tôi', guest: 'quý khách', opening: 'Trân trọng kính mời' } as const;
export const ADDRESSING_PRESETS = [
  ...['ông bà', 'bác', 'cô', 'chú', 'dì'].map(guest => ({label: `Gia đình ${guest.charAt(0).toLocaleUpperCase('vi-VN') + guest.slice(1)}`, self:'chúng cháu', guest, opening:'Kính mời'})),
  ...['anh', 'chị'].map(guest => ({label: `Gia đình ${guest.charAt(0).toLocaleUpperCase('vi-VN') + guest.slice(1)}`, self:'chúng em', guest, opening:'Thân mời'})),
  {label:'Bạn bè', self:'chúng mình', guest:'bạn', opening:'Thân mời'},
  {label:'Trang trọng', ...ADDRESSING_DEFAULTS},
];
const limits = {self:80, guest:80, opening:120, displayName:200} as const;
const FAMILY_GUEST_TITLES = new Set([
  'ông', 'bà', 'ông bà', 'bác', 'cô', 'chú', 'dì', 'cậu', 'mợ', 'anh', 'chị', 'anh chị', 'em',
]);
const clean = (value?: string) => (value ?? '').normalize('NFC').trim().replace(/\s+/gu, ' ');
export const capitalizeSentence = (value: string) => value.charAt(0).toLocaleUpperCase('vi-VN') + value.slice(1);

/** Strict boundary parser; blank fields inherit defaults without rewriting legacy names. */
export function parseAddressing(value: unknown): Addressing | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  let result: Addressing = {};
  for (const [key, raw] of Object.entries(value)) {
    if (!Object.hasOwn(limits, key) || typeof raw !== 'string' || /[\u0000-\u001f\u007f]/u.test(raw)) return null;
    const normalized = clean(raw);
    if (normalized.length > limits[key as keyof typeof limits]) return null;
    if (normalized) result = {...result, [key]: normalized};
  }
  return result;
}

export function resolveAddressing(name?: string, config?: Addressing | null) {
  const self = clean(config?.self).toLocaleLowerCase('vi-VN') || ADDRESSING_DEFAULTS.self;
  const guestTitle = clean(config?.guest).toLocaleLowerCase('vi-VN') || ADDRESSING_DEFAULTS.guest;
  const guest = FAMILY_GUEST_TITLES.has(guestTitle) ? `gia đình ${guestTitle}` : guestTitle;
  const opening = capitalizeSentence(clean(config?.opening) || ADDRESSING_DEFAULTS.opening);
  const guestName = clean(name);
  const normalizedName = guestName.toLocaleLowerCase('vi-VN');
  const alreadyHasFamilyTitle = normalizedName === guest || normalizedName.startsWith(`${guest} `);
  const alreadyHasTitle = normalizedName === guestTitle || normalizedName.startsWith(`${guestTitle} `);
  const nameWithoutTitle = alreadyHasTitle
    ? guestName.slice(guestTitle.length).trim()
    : guestName;
  const displayName = clean(config?.displayName) || (clean(config?.guest)
    ? (alreadyHasFamilyTitle ? guestName : clean(`${guest} ${nameWithoutTitle}`))
    : guestName || 'Quý khách');
  return {self, guest, opening, displayName};
}

export function splitGuestDisplayName(displayName: string, guest: string) {
  const name = clean(displayName);
  const honorific = clean(guest);
  const normalizedName = name.toLocaleLowerCase('vi-VN');
  const normalizedHonorific = honorific.toLocaleLowerCase('vi-VN');
  const hasHonorific = normalizedHonorific && normalizedName.startsWith(`${normalizedHonorific} `);

  if (!hasHonorific) return { honorific: null, name };

  return {
    honorific: name.slice(0, honorific.length),
    name: name.slice(honorific.length).trim(),
  };
}

export function invitationCopy(name?: string, config?: Addressing | null) {
  const resolved = resolveAddressing(name, config);
  const {self, guest} = resolved;
  return {
    ...resolved,
    invitation: `${capitalizeSentence(self)} rất mong ${guest} đến chung vui trong ngày thành hôn của ${coupleNames}.`,
    message: `${capitalizeSentence(self)} mong được cùng ${guest} lưu giữ những kỷ niệm đẹp trong ngày đặc biệt này.`,
    thanks: `Sự hiện diện của ${guest} là niềm vui và vinh hạnh đối với ${self} và gia đình.`,
    countdown: `Cùng đếm từng khoảnh khắc đến ngày ${self} về chung một nhà.`,
    completed: `Chân thành cảm ơn ${guest} đã gửi lời chúc và chung vui cùng hai gia đình.`,
    details: `Ngày ${self} về chung một nhà`,
    album: `Mỗi khoảnh khắc là một phần ký ức ${self} muốn được sẻ chia cùng ${guest}.`,
    location: `Hẹn gặp ${guest} tại ngày vui của ${self}`,
  };
}
export type InvitationCopy = ReturnType<typeof invitationCopy>;

export function buildInviteShareMessage(name: string | undefined, config: Addressing | null | undefined, link: string) {
  const resolved = resolveAddressing(name, config);
  const sender = resolved.self.replace(/^chúng\s+/iu, '');
  const displayNameOverride = clean(config?.displayName);
  const guestTitle = clean(config?.guest).toLocaleLowerCase('vi-VN') || ADDRESSING_DEFAULTS.guest;
  const recipient = displayNameOverride
    ? resolved.displayName
    : guestTitle === ADDRESSING_DEFAULTS.guest
      ? clean(name) || ADDRESSING_DEFAULTS.guest
      : resolved.displayName.replace(/^gia đình\s+/iu, '');
  if (resolved.self === ADDRESSING_DEFAULTS.self && guestTitle === ADDRESSING_DEFAULTS.guest) {
    const formalRecipient = displayNameOverride || clean(name) || ADDRESSING_DEFAULTS.guest;
    return `Chúng tôi trân trọng gửi tới ${formalRecipient} thiệp mời đám cưới.\nRất mong quý khách đến chung vui cùng gia đình chúng tôi!\n\n${link}`;
  }

  const isFriendly = guestTitle.includes('bạn') || resolved.self.includes('mình');
  const audience = displayNameOverride
    ? recipient
    : FAMILY_GUEST_TITLES.has(guestTitle) ? `${guestTitle} và gia đình` : guestTitle;
  const sendPhrase = isFriendly ? 'gửi' : 'xin gửi';
  const sentenceEnding = isFriendly ? 'nhé' : 'ạ';

  return `${capitalizeSentence(sender)} ${sendPhrase} ${recipient} thiệp mời đám cưới của ${resolved.self} ${sentenceEnding}.\nRất mong ${audience} đến chung vui cùng ${resolved.self}!\n\n${link}`;
}
