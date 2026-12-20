const { chromium, expect } = require("@playwright/test");

const baseURL = "http://127.0.0.1:8094/nginx_app/";

async function checkPages() {
  console.log("Starting GitHub Pages compatibility tests...");

  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });

  try {
    const page = await browser.newPage({
      reducedMotion: "reduce",
    });

    const errors = [];

    // Capture JavaScript errors
    page.on("pageerror", (error) => {
      errors.push(error.message);
    });

    // Capture HTTP errors
    page.on("response", (response) => {
      if (response.status() >= 400) {
        errors.push(
          `${response.status()} - ${response.url()}`
        );
      }
    });

    // Test 1 - Website availability
    console.log("Testing website availability...");

    const response = await page.goto(baseURL);

    expect(response.status()).toBe(200);

    console.log("Website loaded successfully");

    // Test 2 - Food gallery
    console.log("Testing food gallery...");

    await expect(
      page.locator("#gallery article")
    ).toHaveCount(32);

    console.log("All 32 dishes loaded");

    // Test 3 - Multilingual support
    console.log("Testing languages...");

    for (const lang of ["fr", "ar", "en"]) {
      await page.click("header summary");

      await page.click(
        `header [data-language="${lang}"]`
      );

      await expect(
        page.locator("html")
      ).toHaveAttribute("lang", lang);

      await expect(
        page.locator("html")
      ).toHaveAttribute(
        "dir",
        lang === "ar" ? "rtl" : "ltr"
      );

      console.log(`Language ${lang} passed`);
    }

    // Test 4 - Image loading
    console.log("Testing all food images...");

    await page.evaluate(async () => {
      const images = [
        ...document.querySelectorAll("#gallery img"),
      ];

      if (images.length !== 32) {
        throw new Error(
          `Expected 32 images, found ${images.length}`
        );
      }

      await Promise.all(
        images.map(async (img) => {
          img.loading = "eager";

          await img.decode();

          if (img.naturalWidth === 0) {
            throw new Error(
              `Broken image: ${img.src}`
            );
          }
        })
      );
    });

    console.log("All 32 images loaded successfully");

    // Test 5 - Deep linking
    console.log("Testing dish deep linking...");

    await page.goto(baseURL + "#dish/brik");

    await expect(
      page.locator("#dishTitle")
    ).toContainText(/brik/i);

    console.log("Dish deep linking passed");

    // Test 6 - JavaScript and HTTP errors
    console.log("Checking application errors...");

    expect(errors).toEqual([]);

    console.log("No JavaScript or HTTP errors detected");

    console.log("--------------------------------");
    console.log("All GitHub Pages tests passed");
    console.log("--------------------------------");

  } finally {
    await browser.close();
  }
}

checkPages().catch((error) => {
  console.error("GitHub Pages tests failed");
  console.error(error);
  process.exitCode = 1;
});