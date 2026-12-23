import { expect, test, type Locator } from "@playwright/test";

type Faces = { top: number; bottom: number };

// Vertical band of the couple's faces in each photo, as a fraction of the photo height.
const COVER_FACES = { top: 0.47, bottom: 0.57 };
const COUNTDOWN_FACES = { top: 0.41, bottom: 0.56 };
const CLOSING_FACES = { top: 0.495, bottom: 0.58 };
const SCREENS = [[320, 568], [360, 640], [375, 667], [390, 664], [390, 844], [430, 932], [1440, 800]];

function textOverFaces(section: Locator, faces: Faces) {
  return section.evaluate((element, band) => {
    const image = element.querySelector("img")!;
    const box = image.getBoundingClientRect();
    const photoHeight = image.naturalHeight * Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight);
    const positionY = parseFloat(getComputedStyle(image).objectPosition.split(" ")[1]) / 100;
    const photoTop = box.top + (box.height - photoHeight) * positionY;
    return [...element.querySelectorAll("p, h1, h2, button, [role=timer]")]
      .filter((item) => {
        const rect = item.getBoundingClientRect();
        return rect.bottom > photoTop + photoHeight * band.top && rect.top < photoTop + photoHeight * band.bottom;
      })
      .map((item) => item.textContent);
  }, faces);
}

for (const [width, height] of SCREENS) {
  test(`text stays off the couple's faces at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const openButton = page.getByRole("button", { name: "Mở thiệp", exact: true });
    await expect(openButton).toBeInViewport({ ratio: 1 });
    expect(await textOverFaces(page.locator(".invitation-cover"), COVER_FACES)).toEqual([]);

    await openButton.click();
    for (const [section, faces] of [
      [page.getByRole("region", { name: "Đếm ngược đến ngày cưới" }), COUNTDOWN_FACES],
      [page.locator("footer"), CLOSING_FACES],
    ] as const) {
      await section.scrollIntoViewIfNeeded();
      await expect.poll(() => section.locator("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
      expect(await textOverFaces(section, faces)).toEqual([]);
    }
  });
}
