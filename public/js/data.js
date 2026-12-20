export const languages = ["en", "fr", "ar"];
export const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Keep the in-memory state for this visit. */
  }
}
export function normalize(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\p{M}ـ]/gu, "")
    .replace(/ى/g, "ي")
    .replace(/œ/g, "oe")
    .trim();
}
export async function load() {
  const get = async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw Error(url);
    return res.json();
  };
  const [foods, meta, images, ...strings] = await Promise.all(
    [
      "food.json",
      "metadata.json",
      "sizes.json",
      ...languages.map((l) => "locales/" + l + ".json"),
    ].map(get),
  );
  if (foods.length !== 32 || new Set(foods.map((d) => d.id)).size !== 32)
    throw Error("Invalid catalog");
  for (const d of foods) {
    if (
      !meta[d.id] ||
      !images[d.id] ||
      !languages.every((l) => d.name[l]?.trim() && d.description[l]?.trim())
    )
      throw Error(d.id);
    Object.assign(d, meta[d.id], images[d.id]);
    d.search = normalize(
      [
        ...Object.values(d.name),
        d.aliases || "",
        d.id.replaceAll("-", " "),
      ].join(" "),
    );
  }
  return {
    foods,
    strings: Object.fromEntries(languages.map((l, i) => [l, strings[i]])),
  };
}
