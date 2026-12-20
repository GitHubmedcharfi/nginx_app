import { setupLanguages, updateLanguages } from "./language.js?v=2";
import { load, read, write, languages, normalize } from "./data.js?v=2";
import { icon } from "./icons.js?v=2";
import { animate, entrance, motion } from "./motion.js?v=2";
const $ = (s) => document.querySelector(s),
  all = (s) => document.querySelectorAll(s);
let lang = read("language", "en");
if (!languages.includes(lang)) lang = "en";
const dialog = $("dialog"),
  input = $("input"),
  header = $("header");
const ids = ["home", "explore", "regions", "culture"];
const slides = [
  "bambalouni",
  "harissa-traditionnelle",
  "mtabga",
  "the-tunisien-aux-pignons",
  "zlabia-tunisienne",
];
const signatures = [
  "couscous",
  "brik",
  "lablabi",
  "ojja",
  "kafteji",
  "rouz-jerbi",
];
const byId = (id) => foods.find((d) => d.id === id);
const number = (n) => String(n).padStart(2, "0");
let foods,
  strings,
  t,
  slide = 0,
  feature = 0,
  category = 0,
  town = 0,
  current,
  origin,
  closing = false;
const name = (d) => d.name[lang],
  description = (d) => d.description[lang];
const image = (d, size = "25vw", priority = false) =>
  `<img src="${d.image}" srcset="${d.variants.map(([file, w]) => file + " " + w + "w").join(",")}" sizes="(max-width:700px) 95vw, ${size}" width="${d.width}" height="${d.height}" alt="${name(d)}" loading="${priority ? "eager" : "lazy"}" fetchpriority="${priority ? "high" : "auto"}">`;
const openLink = (d, label, style = "") =>
  `<a href="#dish/${d.id}" class="${style}">${label}</a>`;
const pager = (key, i, len) =>
  `<button data-step="-1" data-key="${key}" class="circle" aria-label="${t.prev}">${icon("back")}</button><span dir="ltr">${number(i + 1)} <b>/</b> ${number(len)}</span><button data-step="1" data-key="${key}" class="circle" aria-label="${t.next}">${icon("arrow")}</button>`;
function translate() {
  t = strings[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = t.brand + " | " + t.explore;
  $("meta[name=description]").content = $(
    'meta[property="og:description"]',
  ).content = t.intro;
  $('meta[property="og:title"]').content = t.brand;
  all("[data-t]").forEach((el) => (el.textContent = t[el.dataset.t]));
  all("[data-label]").forEach((el) =>
    el.setAttribute("aria-label", t[el.dataset.label]),
  );
  all(".brand").forEach(
    (el) =>
      (el.innerHTML =
        '<img width="46" height="46" alt="" src="favicon.svg"><span>' +
        t.brand.replace(/ (of|de) /, " <em>$1</em> ") +
        "</span>"),
  );
  all("nav").forEach(
    (el) =>
      (el.innerHTML = ids
        .map((id) => `<a href="#${id}">${t[id]}</a>`)
        .join("")),
  );
  updateLanguages(lang, t.language);
  input.placeholder = t.search;
  $("footer small").textContent =
    "© " + new Date().getFullYear() + " " + t.brand;
  hero();
  showFeature();
  filters();
  gallery();
  region();

  $(".stories").innerHTML = ["grain", "oil", "sweet"]
    .map(
      (key, i) =>
        `<article>${openLink(byId(["couscous", "harissa-traditionnelle", "zlabia-tunisienne"][i]), image(byId(["couscous", "harissa-traditionnelle", "zlabia-tunisienne"][i]), "31vw"))}<h3>${t[key]}</h3><p>${t[key + "Text"]}</p></article>`,
    )
    .join("");
  if (current) details(current);
  highlight();
}
function hero() {
  const d = byId(slides[slide]);
  const first = $("#slide a:not([class])");
  if (first && slide === 0) {
    first.className = "initial";
    first.querySelector("img").alt = name(d);
    first.insertAdjacentHTML(
      "beforeend",
      `<div class="caption"><strong>${name(d)}</strong><span>${icon("pin")}${t.towns[d.region]}</span></div>`,
    );
  } else
    $("#slide").innerHTML = openLink(
      d,
      image(d, "40vw", true) +
        `<div class="caption"><strong>${name(d)}</strong>${d.region != null ? "<span>" + icon("pin") + t.towns[d.region] + "</span>" : ""}</div>`,
    );
  $(".photoNav").innerHTML = pager("hero", slide, slides.length);
}
function showFeature() {
  const d = byId(signatures[feature]);
  $(".pager").innerHTML = pager("feature", feature, signatures.length);
  $("#feature").classList.toggle("reverse", !!(feature % 2));
  $("#feature").innerHTML = `<div class="stack">${[0, 1, 2]
    .map((n) => {
      const item = byId(signatures[(feature + n) % 6]);
      return openLink(item, image(item, "22vw"));
    })
    .join(
      "",
    )}</div><article><h3>${name(d)}</h3><p>${description(d)}</p>${openLink(d, t.details + icon("arrow"), "link")}</article>`;
}
function filters() {
  $("#filters").innerHTML = t.cats
    .map(
      (label, i) =>
        `<button data-cat="${i}" aria-pressed="${category === i}">${label}</button>`,
    )
    .join("");
}
function card(d) {
  return `<article class="card">${openLink(d, `<div>${image(d, "(max-width:1000px) 45vw, 25vw")}</div><small>${t.cats[d.categories[0]]}</small><h3>${name(d)}</h3><p>${description(d)}</p><span class="link">${t.details} ${icon("arrow")}</span>`)}</article>`;
}
function gallery() {
  const q = normalize(input.value);
  const matches = foods.filter(
    (d) =>
      (!category || d.categories.includes(category)) && d.search.includes(q),
  );
  $("output").textContent =
    t.results + " · " + matches.length + " / " + foods.length;
  $("#gallery").innerHTML =
    matches.map(card).join("") || "<p>" + t.empty + "</p>";
}
function region() {
  const points = [
    [10.35, 36.87],
    [11.06, 35.5],
    [10.76, 34.74],
    [10.86, 33.81],
  ];
  const buttons = (map) =>
    t.towns
      .map(
        (label, i) =>
          `<button data-town="${i}" aria-pressed="${town === i}" ${map ? `style="left:${(points[i][0] - 7) * 20}%;top:${((37.7 - points[i][1]) * 48) / 3.8}%"` : ""}>${label}</button>`,
      )
      .join("");
  $("#map").innerHTML = buttons(true);
  $("#towns").innerHTML = buttons(false);
  $("#region").innerHTML =
    `<h3>${t.towns[town]}</h3><p>${t[["north", "mahdia", "sfax", "djerba"][town]]}</p>` +
    foods
      .filter((d) => d.region === town)
      .map((d) =>
        openLink(
          d,
          image(d, "90px").replace(/alt="[^"]*"/, 'alt=""') +
            name(d) +
            icon("arrow"),
          "mini",
        ),
      )
      .join("");
}
function details(d) {
  current = d;
  const related = foods.filter(
    (item) =>
      item !== d && item.categories.some((c) => d.categories.includes(c)),
  );
  if (!related.length)
    related.push(
      ...foods.filter((item) =>
        item.categories.includes(d.categories.includes(7) ? 6 : 4),
      ),
    );
  $("#detail").innerHTML =
    `<div class="portrait">${image(d, "32vw", true)}</div><article><small>${d.categories
      .map((i) => t.cats[i])
      .concat(t.towns[d.region] || [])
      .filter(Boolean)
      .join(
        " · ",
      )}</small><h2 id="dishTitle">${name(d)}</h2><p>${description(d)}</p><button class="link" id="copy">${t.copy}</button><h3>${t.related}</h3><div class="related">${related
      .slice(0, 3)
      .map((item) => openLink(item, name(item), "link"))
      .join(
        "",
      )}</div><div class="pager">${pager("detail", foods.indexOf(d), foods.length)}</div></article>`;

  dialog.scrollTop = 0;
  document.title = name(d) + " | " + t.brand;
}
function route() {
  const hash = location.hash;
  const d = hash.startsWith("#dish/") && byId(hash.slice(6));
  if (d) {
    const initial = !dialog.open;
    if (initial) {
      origin = document.activeElement;
      dialog.showModal();
    }
    details(d);
    animate(initial ? dialog : $("#detail"));
    if (!initial) $("#close").focus({ preventScroll: true });
    return;
  }
  if (dialog.open) {
    dialog.close();
    current = null;
    document.title = t.brand + " | " + t.explore;
    if (origin?.isConnected) origin.focus({ preventScroll: true });
    else if (
      origin?.hash &&
      document.querySelector('main a[href="' + origin.hash + '"]')
    )
      document
        .querySelector('main a[href="' + origin.hash + '"]')
        .focus({ preventScroll: true });
  }
  highlight();
}
function close() {
  if (closing) return;
  closing = true;
  const finish = () => {
    closing = false;
    if (history.state?.dish) history.back();
    else {
      history.replaceState(null, "", location.pathname + location.search);
      route();
    }
  };
  if (motion() && dialog.animate)
    dialog
      .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140 })
      .finished.then(finish, finish);
  else finish();
}
function step(key, n) {
  if (key === "detail") {
    const d = foods[(foods.indexOf(current) + n + foods.length) % foods.length];
    history.replaceState(history.state, "", "#dish/" + d.id);
    route();
  } else if (key === "hero") {
    slide = (slide + n + slides.length) % slides.length;
    hero();
    animate("#slide img");
  } else {
    feature = (feature + n + 6) % 6;
    showFeature();
    animate("#feature");
  }
}
function menu(open) {
  $("#toggle").setAttribute("aria-expanded", open);
  $("#toggle").innerHTML = icon(open ? "close" : "menu");
  $("#menu").classList.toggle("open", open);
}
function highlight() {
  header.classList.toggle("scrolled", scrollY > 24);
  let active = "home";
  for (const id of ids) {
    const el = $("#" + id);
    if (!el.hidden && el.getBoundingClientRect().top <= innerHeight * 0.35)
      active = id;
  }
  all("#menu a").forEach((a) =>
    a.hash === "#" + active
      ? a.setAttribute("aria-current", "location")
      : a.removeAttribute("aria-current"),
  );
}

function refresh() {
  gallery();
  animate("#gallery .card:nth-child(-n+8)");
}
function bind() {
  all("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
  $("#close").innerHTML = icon("close");
  menu(false);
  setupLanguages((code) => {
    menu(false);
    if (code === lang) return;
    lang = code;
    write("language", lang);
    translate();
    animate(dialog.open ? "#detail" : ".lead");
  });
  input.addEventListener("input", refresh);
  document.addEventListener("click", async (e) => {
    const a = e.target.closest("a,button");
    if (!e.target.closest("#toggle")) menu(false);
    if (e.target === dialog && e.clientX !== 0) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        close();
    }
    if (!a) return;
    const { key, step: n, cat, town: place } = a.dataset;
    if (
      a.hash?.startsWith("#dish/") &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey
    ) {
      e.preventDefault();
      if (!dialog.open) a.focus({ preventScroll: true });
      history[dialog.open ? "replaceState" : "pushState"](
        dialog.open ? history.state : { dish: true },
        "",
        a.hash,
      );
      route();
    } else if (a.id === "toggle")
      menu(a.getAttribute("aria-expanded") !== "true");
    else if (n) {
      step(key, Number(n));
      $(`[data-key="${key}"][data-step="${n}"]`).focus({ preventScroll: true });
    } else if (cat) {
      category = Number(cat);
      filters();
      $(`[data-cat="${cat}"]`).focus({ preventScroll: true });
      refresh();
    } else if (a.id === "clear") {
      input.value = "";
      category = 0;
      filters();
      refresh();
      input.focus({ preventScroll: true });
    } else if (place) {
      const parent = a.parentElement;
      town = Number(place);
      region();
      parent.children[town].focus({ preventScroll: true });
      animate("#region");
    } else if (a.id === "close") close();
    else if (a.id === "copy") {
      try {
        await navigator.clipboard.writeText(location.href);
        a.textContent = t.copied;
      } catch {
        prompt(t.copy, location.href);
      }
    }
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("#menu").classList.contains("open")) {
      menu(false);
      $("#toggle").focus();
    }
    if (!dialog.open || (e.target.closest(".lang") && e.key !== "Tab")) return;
    if (["ArrowRight", "ArrowLeft"].includes(e.key))
      step(
        "detail",
        (e.key === "ArrowRight" ? 1 : -1) * (lang === "ar" ? -1 : 1),
      );
    if (e.key === "Tab") {
      const items = dialog.querySelectorAll("summary,button,a");
      const [first, last] = [items[0], items[items.length - 1]];
      if (e.shiftKey && document.activeElement === first) {
        last.focus();
        e.preventDefault();
      }
      if (!e.shiftKey && document.activeElement === last) {
        first.focus();
        e.preventDefault();
      }
    }
  });
  let start;
  dialog.addEventListener("touchstart", (e) => (start = e.touches[0]), {
    passive: true,
  });
  dialog.addEventListener("touchend", (e) => {
    if (!start) return;
    const dx = start.clientX - e.changedTouches[0].clientX;
    if (
      Math.abs(dx) > 70 &&
      Math.abs(start.clientY - e.changedTouches[0].clientY) < 45
    )
      step("detail", Math.sign(dx) * (lang === "ar" ? -1 : 1));
    start = null;
  });
  addEventListener("hashchange", route);
  addEventListener("scroll", highlight, { passive: true });
}
async function init() {
  try {
    ({ foods, strings } = await load());
    bind();
    translate();
    $("#loading").hidden = true;
    route();
    if (location.hash && !dialog.open)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
    try {
      entrance();
    } catch (error) {
      console.warn("Motion unavailable", error);
    }
  } catch (err) {
    console.error(err);
    const fallback =
      strings?.[lang] ||
      (await fetch("locales/" + lang + ".json")
        .then((r) => r.json())
        .catch(() => ({
          error: "Could not load the collection.",
          retry: "Retry",
        })));
    $("#loading").hidden = false;
    $("#loading").innerHTML =
      fallback.error + ' <button class="link">' + fallback.retry + "</button>";
    $("#loading button").onclick = () => location.reload();
  }
}
init();
