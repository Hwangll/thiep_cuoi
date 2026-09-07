export type WeddingImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type FamilyDetails = {
  fatherName: string;
  motherName: string;
  address: string;
};

export type TimelineEntry = {
  time: string;
  title: string;
  description?: string;
};

/**
 * Nguồn dữ liệu duy nhất của thiệp cưới.
 *
 * Các chuỗi rỗng là thông tin chưa được gia đình xác nhận. Component sẽ tự ẩn
 * hoặc hiển thị trạng thái "Đang cập nhật", không thay bằng dữ liệu giả.
 * Ảnh mới đặt trong `public/wedding/` rồi khai báo bằng đường dẫn `/wedding/...`.
 */
export const weddingConfig = {
  groomName: "Thành Nam",
  brideName: "Quỳnh Anh",
  weddingDate: "", // ISO 8601, ví dụ: 2026-12-20T11:00:00+07:00
  guestArrivalTime: "",
  ceremonyTime: "",
  partyTime: "",
  venueName: "Bát Tràng",
  venueAddress: "Bát Tràng, Gia Lâm, Hà Nội",
  googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=B%C3%A1t%20Tr%C3%A0ng%2C%20Gia%20L%C3%A2m%2C%20H%C3%A0%20N%E1%BB%99i",
  musicUrl: "",
  heroImage: null as WeddingImage | null,
  groomFamily: {
    fatherName: "",
    motherName: "",
    address: "",
  } satisfies FamilyDetails,
  brideFamily: {
    fatherName: "",
    motherName: "",
    address: "",
  } satisfies FamilyDetails,
  timeline: [] as TimelineEntry[],
  gallery: [] as WeddingImage[],
  invitationMessage:
    "Sự hiện diện của bạn là niềm vui và vinh hạnh đối với gia đình chúng tôi.",
  thankYouMessage:
    "Sự hiện diện của bạn là niềm vui và vinh hạnh đối với gia đình chúng tôi.",
} as const;

export const coupleNames = `${weddingConfig.groomName} & ${weddingConfig.brideName}`;

export const weddingPlaceholderImages: WeddingImage[] = [
  {
    src: "/wedding/stationery-hero.webp",
    alt: "Phong bì cưới trắng bên hoa mao lương và cành ô liu",
    width: 1122,
    height: 1402,
  },
  {
    src: "/wedding/floral-detail.webp",
    alt: "Hoa trắng và ruy băng lụa trên nền giấy thủ công",
    width: 1536,
    height: 1024,
  },
];

export function getWeddingDate(): Date | null {
  const value = weddingConfig.weddingDate.trim();
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatWeddingDate(date = getWeddingDate()): string {
  if (!date) return "";

  return new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
}

export function hasFamilyDetails(family: FamilyDetails): boolean {
  return Boolean(
    family.fatherName.trim() || family.motherName.trim() || family.address.trim(),
  );
}

export function hasGoogleMapsUrl(): boolean {
  try {
    const url = new URL(weddingConfig.googleMapsUrl);
    return url.protocol === "https:" &&
      (url.hostname === "maps.google.com" ||
        url.hostname === "www.google.com" ||
        url.hostname === "goo.gl" ||
        url.hostname === "maps.app.goo.gl");
  } catch {
    return false;
  }
}
