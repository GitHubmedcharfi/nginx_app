import { icon } from "./icons.js?v=2";
const names = { en: "English", fr: "Français", ar: "العربية" };
export function setupLanguages(change) {
  const pickers = document.querySelectorAll(".lang");
  for (const picker of pickers) {
    picker.innerHTML = `<summary>${icon("globe")}<span></span><b></b>${icon("chevron")}</summary><div class="choices">${Object.entries(
      names,
    )
      .map(
        ([code, label]) =>
          `<button data-language="${code}"><small aria-hidden="true">${code.toUpperCase()}</small><span lang="${code}">${label}</span>${icon("check")}</button>`,
      )
      .join("")}</div>`;
    const trigger = picker.querySelector("summary");
    const buttons = [...picker.querySelectorAll("button")];
    const dismiss = () => {
      picker.open = false;
      trigger.focus({ preventScroll: true });
    };
    // Keep WebKit from moving focus to the parent dialog before click.
    picker.addEventListener("mousedown", (e) => {
      if (e.target.closest("[data-language]")) e.preventDefault();
    });
    picker.addEventListener("click", (e) => {
      const choice = e.target.closest("[data-language]");
      if (choice) {
        dismiss();
        change(choice.dataset.language);
      }
    });
    picker.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && picker.open) {
        e.preventDefault();
        e.stopPropagation();
        dismiss();
      }
      if (["ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        picker.open = true;
        const idx = buttons.indexOf(e.target);
        buttons[
          idx < 0
            ? e.key === "ArrowDown"
              ? 0
              : buttons.length - 1
            : (idx + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) %
              buttons.length
        ].focus();
      }
    });
    picker.addEventListener("focusout", (e) => {
      if (e.relatedTarget && !e.relatedTarget.matches("dialog") && !picker.contains(e.relatedTarget))
        picker.open = false;
    });
  }
  document.addEventListener("click", (e) => {
    for (const picker of pickers)
      if (!picker.contains(e.target)) picker.open = false;
  });
}
export function updateLanguages(lang, label) {
  for (const picker of document.querySelectorAll(".lang")) {
    const trigger = picker.querySelector("summary");
    trigger.setAttribute("aria-label", label + " · " + names[lang]);
    trigger.querySelector("span").textContent = names[lang];
    trigger.querySelector("b").textContent =
      lang === "ar" ? names.ar : lang.toUpperCase();
    for (const button of picker.querySelectorAll("button"))
      button.setAttribute("aria-pressed", button.dataset.language === lang);
  }
}
