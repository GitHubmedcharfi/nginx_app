const assert = require("node:assert/strict"),
  fs = require("node:fs");
const dishes = require("../food.json"),
  expected = require("./images.json"),
  meta = require("../public/metadata.json");
assert.equal(dishes.length, 32);
assert.equal(new Set(dishes.map((d) => d.id)).size, 32);
assert.equal(expected.length, 32);
assert.deepEqual(fs.readdirSync("images").sort(), [...expected].sort());
assert.deepEqual(
  dishes.map((d) => d.image).sort(),
  expected.map((x) => "images/" + x).sort(),
);
for (const d of dishes) {
  assert.match(d.id, /^[a-z0-9-]+$/);
  assert(meta[d.id].categories.every((i) => i > 0 && i <= 8));
  for (const lang of ["en", "fr", "ar"])
    for (const field of ["name", "description"])
      assert(d[field][lang]?.trim(), d.id + " " + lang + " " + field);
}
for (const lang of ["fr", "ar"])
  assert.deepEqual(
    Object.keys(require("../public/locales/" + lang + ".json")).sort(),
    Object.keys(require("../public/locales/en.json")).sort(),
  );
console.log(
  "32 unique IDs, 32 exact image paths, 96 names and 96 descriptions validated",
);
module.exports = dishes;
