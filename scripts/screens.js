const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    await p.goto("http://localhost:8080");
    await p.waitForSelector("#gallery article");
    async function capture(name) {
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((i) => {
            i.loading = "eager";
            return i.decode();
          }),
        );
      });
      await p.screenshot({ path: "screenshots/" + name + ".png" });
    }
    for (const l of ["en", "fr", "ar"]) {
      await p.click("header summary");
      await p.click("header [data-language=" + l + "]");
      await capture(l);
    }
    await p.click("header summary");
    await p.click("header [data-language=" + "en" + "]");
    await p.setViewportSize({ width: 390, height: 844 });
    await capture("mobile");
    await p.click("header summary");
    await capture("languages");
    await p.keyboard.press("Escape");
    await p.setViewportSize({ width: 1440, height: 900 });
    await p.click('#menu [href="#explore"]');
    await capture("gallery");

    await p.click('#menu [href="#regions"]');
    await capture("regions");
    await p.click("#region a");
    await capture("details");
  } finally {
    await browser.close();
  }
})();
