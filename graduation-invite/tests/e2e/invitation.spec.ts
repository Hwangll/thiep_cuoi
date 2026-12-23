import { expect, test } from "@playwright/test";

test("static invitation greets quý khách and fits a mobile screen", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Quý khách", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Mở thiệp", exact: true }).click();
  await expect(page.getByText("Chúng tôi rất mong quý khách đến chung vui trong ngày thành hôn của", { exact: true })).toBeVisible();
  // The entrance animation scales the page slightly, so wait for it to settle.
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test("album photos load and open in the lightbox", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Mở thiệp", exact: true }).click();
  const thumbnails = page.locator("#album").getByRole("button", { name: /^Xem ảnh lớn/ });
  await expect(thumbnails).toHaveCount(8);
  for (const thumbnail of await thumbnails.all()) {
    await thumbnail.scrollIntoViewIfNeeded();
    await expect.poll(() => thumbnail.locator("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  }

  await thumbnails.last().click();
  const lightbox = page.getByRole("dialog");
  // The lightbox must cover the visible screen, wherever the page is scrolled.
  const geometry = await lightbox.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const photo = element.querySelector("img")!.getBoundingClientRect();
    return { top: box.top, height: box.height, viewport: window.innerHeight, photoVisible: photo.top >= 0 && photo.bottom <= window.innerHeight };
  });
  expect(geometry).toEqual({ top: 0, height: geometry.viewport, viewport: geometry.viewport, photoVisible: true });

  const firstLabel = await lightbox.getAttribute("aria-label");
  await page.keyboard.press("ArrowRight");
  await expect(lightbox).not.toHaveAttribute("aria-label", firstLabel ?? "");
  await page.keyboard.press("Escape");
  await expect(lightbox).toHaveCount(0);
});

test("removed backend routes no longer exist", async ({ request }) => {
  for (const path of ["/admin", "/invite/guest_khach_moi_mau"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
});

test("lightbox photos can be swiped on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Mở thiệp", exact: true }).click();
  await page.locator("#album").getByRole("button", { name: /^Xem ảnh lớn/ }).first().click();
  const lightbox = page.getByRole("dialog");
  const swipe = (from: number, to: number) => lightbox.evaluate((element, [startX, endX]) => {
    const touch = (clientX: number) => new Touch({ identifier: 1, target: element, clientX, clientY: 400 });
    element.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [touch(startX)], changedTouches: [touch(startX)] }));
    element.dispatchEvent(new TouchEvent("touchend", { bubbles: true, touches: [], changedTouches: [touch(endX)] }));
  }, [from, to]);

  await expect(lightbox.getByText("1/8")).toBeVisible();
  await swipe(300, 100);
  await expect(lightbox.getByText("2/8")).toBeVisible();
  await swipe(100, 300);
  await expect(lightbox.getByText("1/8")).toBeVisible();
  await swipe(200, 180);
  await expect(lightbox.getByText("1/8")).toBeVisible();
});

test("cover and hero photos reach behind the iPhone toolbars", async ({ page }) => {
  // iOS 26+ Safari paints a solid strip instead of fixed elements behind its bars.
  await page.setViewportSize({ width: 430, height: 739 });
  await page.goto("/");
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute("content", /viewport-fit=cover/);

  const measure = (selector: string) => page.locator(selector).evaluate((element) => ({
    position: getComputedStyle(element).position,
    top: element.getBoundingClientRect().top,
    bleed: element.getBoundingClientRect().bottom - window.innerHeight,
  }));
  expect(await measure(".invitation-cover")).toEqual({ position: "relative", top: 0, bleed: 96 });

  await page.getByRole("button", { name: "Mở thiệp", exact: true }).click();
  await expect(page.locator("#hero")).toBeVisible();
  expect(await measure("#hero")).toEqual({ position: "relative", top: 0, bleed: 96 });
});
