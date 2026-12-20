const fs = require("node:fs"),
  sharp = require("sharp"),
  dishes = require("./validate");
const copy = (src, dest) => fs.copyFileSync(src, "public/" + dest);
async function build() {
  for (const dir of ["images", "fonts", "vendor", "optimized"])
    fs.mkdirSync("public/" + dir, { recursive: true });
  copy("food.json", "food.json");
  const sizes = {};
  for (const { id, image } of dishes) {
    copy(image, image);
    const { width, height } = await sharp(image).metadata();
    const variants = [];
    for (const w of [360, 720, 1280]
      .filter((w) => w < width * 0.82)
      .concat(Math.min(width, 1600))) {
      const path =
        "optimized/" +
        id +
        (w === Math.min(width, 1600) ? "" : "-" + w) +
        ".webp";
      await sharp(image)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 86 })
        .toFile("public/" + path);
      variants.push([path, w]);
    }
    sizes[id] = { width, height, variants };
  }
  fs.writeFileSync("public/sizes.json", JSON.stringify(sizes));
  for (const [target, family, weight, style = "normal"] of [
    ["display", "playfair-display", "wght"],
    ["italic", "playfair-display", "wght", "italic"],
    ["body", "dm-sans", "wght"],
    ["arabic", "ibm-plex-sans-arabic", 400],
    ["bold", "ibm-plex-sans-arabic", 600],
    ["title", "tajawal", 700],
  ]) {
    const variable = weight === "wght";
    const dir =
      "node_modules/@fontsource" +
      (variable ? "-variable" : "") +
      "/" +
      family +
      "/";
    copy(
      dir +
        "files/" +
        family +
        "-" +
        (variable ? "latin" : "arabic") +
        "-" +
        weight +
        "-" +
        style +
        ".woff2",
      "fonts/" + target + ".woff2",
    );
    copy(dir + "LICENSE", "fonts/" + family + "-LICENSE.txt");
  }
  for (const file of ["gsap.min.js", "ScrollTrigger.min.js"])
    copy("node_modules/gsap/dist/" + file, "vendor/" + file);
}
build().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
