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

const photos = {
  gardenEmbrace: { src: "/wedding/hiu00971.webp", alt: "Cô dâu chú rể tựa vào nhau bên hàng cây xanh", width: 1400, height: 2100 },
  studioFull: { src: "/wedding/hiu01481.webp", alt: "Cô dâu chú rể nhìn nhau trên phông nền trắng", width: 1400, height: 2102 },
  studioBouquet: { src: "/wedding/hiu01586.webp", alt: "Cô dâu chú rể cùng nâng bó hoa cưới", width: 1400, height: 2102 },
  ringBox: { src: "/wedding/hiu01728.webp", alt: "Chú rể trao hộp nhẫn, cô dâu mỉm cười", width: 1400, height: 2104 },
  gardenHands: { src: "/wedding/hiu01823.webp", alt: "Cô dâu chú rể nắm tay trong khu vườn", width: 1400, height: 2099 },
  gardenVows: { src: "/wedding/hiu01892.webp", alt: "Cô dâu chú rể đọc lời thề dưới những cánh hoa bay", width: 1400, height: 2099 },
  studioFlowers: { src: "/wedding/hiu02516.webp", alt: "Cô dâu chú rể đứng giữa những khóm hoa", width: 1400, height: 2099 },
  gardenWalk: { src: "/wedding/mb-00116.webp", alt: "Cô dâu chú rể nắm tay dạo bước trên cỏ", width: 1400, height: 2103 },
} satisfies Record<string, WeddingImage>;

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
  coverImage: photos.gardenVows,
  heroImage: photos.gardenEmbrace,
  invitationImage: photos.studioFlowers,
  countdownImage: photos.gardenWalk,
  closingImage: photos.gardenHands,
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
  gallery: [
    photos.studioBouquet,
    photos.ringBox,
    photos.gardenEmbrace,
    photos.gardenWalk,
    photos.gardenVows,
    photos.studioFull,
    photos.studioFlowers,
    photos.gardenHands,
  ] as WeddingImage[],
} as const;

export const coupleNames = `${weddingConfig.groomName} & ${weddingConfig.brideName}`;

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

export type WeddingDateParts = { weekday: string; day: number; month: number; year: number };

export function getWeddingDateParts(date: Date): WeddingDateParts {
  const vietnamTime = new Date(date.getTime() + 7 * 3_600_000);
  return {
    weekday: new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: "Asia/Ho_Chi_Minh" }).format(date),
    day: vietnamTime.getUTCDate(),
    month: vietnamTime.getUTCMonth() + 1,
    year: vietnamTime.getUTCFullYear(),
  };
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
