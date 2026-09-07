import { expect, test } from "@playwright/test";

for (const width of [320, 375, 430]) {
  test(`New Year fallback fits a ${width}px mobile screen`, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: 740 });
    // Exercise a cached build from a previous year and a browser outside Vietnam.
    await page.clock.setFixedTime(new Date("2027-12-31T17:00:00Z"));
    await page.goto("/");
    await page.getByRole("button", { name: "Mở thiệp", exact: true }).click();

    const countdown = page.getByRole("region", { name: "Đếm ngược đến Tết Dương lịch 2029" });
    await expect(countdown).toBeVisible();
    await countdown.scrollIntoViewIfNeeded();
    const timer = countdown.getByRole("timer");
    await expect(timer).not.toContainText("--");
    await expect(timer).toContainText("366Ngày");
    await expect(timer).toHaveAttribute("aria-live", "off");
    for (const label of ["Ngày", "Giờ", "Phút", "Giây"]) {
      await expect(timer.getByText(label, { exact: true })).toBeVisible();
    }
    const geometry = await timer.evaluate((element) => ({
      pageFits: document.documentElement.scrollWidth <= window.innerWidth,
      cellsFit: [...element.children].every((cell) => {
        const rect = cell.getBoundingClientRect();
        return rect.left >= 0 && rect.right <= window.innerWidth && cell.scrollWidth <= cell.clientWidth;
      }),
    }));
    expect(geometry).toEqual({ pageFits: true, cellsFit: true });
    await countdown.screenshot({ path: testInfo.outputPath(`countdown-${width}.png`) });
    await expect(page.getByText("Gia đình sẽ cập nhật địa chỉ chính thức", { exact: false })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("an open invitation celebrates at Vietnam midnight and a fresh visit targets the next year", async ({ page }) => {
  const start = new Date("2026-12-31T16:59:55Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(start);
  await page.goto("/");
  await page.getByRole("button", { name: "Mở thiệp", exact: true }).click();
  await page.clock.runFor(800);
  await expect(page.getByRole("timer")).toBeVisible();
  await page.clock.fastForward(3_200);
  await expect(page.getByRole("timer")).toContainText("01Giây");
  await page.clock.fastForward(1_000);
  await expect(page.getByRole("region", { name: "Chúc mừng năm mới", exact: true })).toBeVisible();
  await expect(page.getByRole("timer")).toHaveCount(0);

  await page.reload();
  await page.getByRole("button", { name: "Mở thiệp", exact: true }).click();
  await page.clock.runFor(800);
  await expect(page.getByRole("region", { name: "Đếm ngược đến Tết Dương lịch 2028" })).toBeVisible();
});
