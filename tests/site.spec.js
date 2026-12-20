const { test, expect } = require("@playwright/test");
const foods = require("../food.json");
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#gallery article")).toHaveCount(32);
});
test("navigation, mobile menu and map", async ({ page }) => {
  await page.click('#menu [href="#regions"]');
  await expect(page.locator("#regions h2")).toBeInViewport();
  await page.click('#map [data-town="3"]');
  await page.click("#region a");
  await expect(page.locator("dialog")).toContainText("Djerbian Rice");
  await page.goBack();
  await expect(page.locator("dialog")).not.toBeVisible();
  await page.click('footer [href="#home"]');
  await expect(page.locator("h1")).toBeInViewport();
  await page.setViewportSize({ width: 375, height: 780 });
  await page.click("#toggle");
  await page.click('#menu [href="#explore"]');
  await expect(page.locator("#explore h2")).toBeInViewport();
  await expect(page.locator("#menu")).toBeHidden();
});
test("filters, aliases, translations and empty search", async ({ page }) => {
  const cards = page.locator("#gallery article");
  await page.click('[data-cat="6"]');
  await expect(cards).toHaveCount(5);
  await page.click("header summary");
  await page.click("header [data-language=" + "fr" + "]");
  await expect(cards).toHaveCount(5);
  await page.click("#clear");
  for (const [q, id] of Object.entries({
    couscous: "couscous",
    كسكسي: "couscous",
    brik: "brik",
    بْرِيك: "brik",
    thé: "the-tunisien-aux-pignons",
    the: "the-tunisien-aux-pignons",
    lablebi: "lablabi",
    lablabi: "lablabi",
    pâtes: "makrouna-salsa-tunisienne",
  })) {
    await page.fill("input", q);
    await expect(cards.locator("a")).toHaveAttribute("href", "#dish/" + id);
  }
  await page.fill("input", "xxxxxx");
  await expect(cards).toHaveCount(0);
  await page.click("#clear");
  await expect(cards).toHaveCount(32);
});
test("modal, history, focus, language and deep links", async ({ page }) => {
  const opener = page.locator("#gallery article a").first();
  await opener.click();
  await expect(page.locator("#close")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#copy")).toBeFocused();
  await page.click('[data-key=detail][data-step="1"]');
  await expect(page.locator("dialog")).toContainText(foods[1].description.en);
  await page.click("dialog summary");
  await page.click("dialog [data-language=" + "ar" + "]");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("dialog")).toContainText(foods[1].description.ar);
  await page.click('[data-key=detail][data-step="-1"]');
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).toBeHidden();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await page.goto("/?share#dish/brik");
  await expect(page.locator("dialog")).toContainText("بريك");
  await page.click("#close");
  await page.click("header summary");
  await page.click("header [data-language=" + "en" + "]");
  await opener.click();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
});
test("language menu keyboard, footer and mobile", async ({ page }) => {
  await expect(page.locator(".fav,.saved,#favorites")).toHaveCount(0);
  const trigger = page.locator("header summary");
  await trigger.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.setViewportSize({ width: 320, height: 650 });
  await page.click("footer summary");
  await page.click("footer [data-language=ar]");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await trigger.click();
  await page.click("header [data-language=en]");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
test("network, images, motion, health and 404", async ({ page, request }) => {
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.on("request", (r) => {
    if (!r.url().startsWith("http://localhost:8080/")) errors.push(r.url());
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await page.waitForSelector("#gallery img");
  await page.evaluate(async () => {
    await Promise.all(
      [...document.images].map((img) => {
        img.loading = "eager";
        return img.decode();
      }),
    );
  });
  await page.click('[data-key=hero][data-step="1"]');
  await expect(page.locator(".caption")).toContainText("Harissa");
  await page.click('[data-key=feature][data-step="1"]');
  await expect(page.locator("#feature h3")).toContainText("Brik");
  expect(errors).toEqual([]);
  expect(await (await request.get("/health")).text()).toMatch(/^ok/);
  const missing = await request.get("/no-such-file");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("Page not found");
});
test("responsive layout and translations", async ({ page }) => {
  for (const lang of ["en", "fr", "ar"]) {
    await page.click("header summary");
    await page.click("header [data-language=" + lang + "]");
    await expect(page.locator("h1")).toContainText(
      require("../public/locales/" + lang + ".json").line,
    );
    for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 880 });
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        lang + width,
      ).toBe(width);
    }
  }
});
