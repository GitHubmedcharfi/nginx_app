const { test, expect } = require("@playwright/test");
test("unreadable storage and catalog retry", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("language", "{}");
  });
  await page.route("**/food.json", (route) =>
    route.fulfill({ status: 503, body: "" }),
  );
  await page.goto("/");
  await page.waitForSelector("#loading button");
  await page.unroute("**/food.json");
  await page.click("#loading button");
  await expect(page.locator("#gallery article")).toHaveCount(32);
});
test("subdirectory, blocked storage and small RTL dialog", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("denied");
      },
    }),
  );
  await page.route("**/guide/**", async (route) => {
    const url = route.request().url().replace("/guide/", "/");
    return route.fulfill({ response: await page.request.get(url) });
  });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/guide/#dish/bambalouni");
  await page.click("dialog summary");
  await page.click("dialog [data-language=ar]");
  await expect(page.locator("#dishTitle")).toContainText("البمبالوني");
  expect(
    await page
      .locator("dialog")
      .evaluate((d) => d.scrollWidth <= d.clientWidth),
  ).toBeTruthy();
  await page.click("#close");
  await expect(page.locator("dialog")).toBeHidden();
});
test("cached pre-redesign assets cannot break the gallery", async ({
  page,
  request,
}) => {
  await page.route(/\/(js\/[^/?]+\.js|css\/site\.css)$/, (route) =>
    route.abort(),
  );
  await page.goto("/");
  await expect(page.locator("#gallery article")).toHaveCount(32);
  await expect(page.locator("#loading")).toBeHidden();
  await page.click("header summary");
  await page.click("header [data-language=fr]");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  for (const url of ["/", "/js/main.js", "/css/site.css", "/food.json"]) {
    const response = await request.get(url);
    expect(response.headers()["cache-control"]).toContain("no-cache");
  }
});
