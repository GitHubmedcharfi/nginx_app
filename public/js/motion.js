export const motion = () =>
  !matchMedia("(prefers-reduced-motion: reduce)").matches && !!window.gsap;
export function animate(target) {
  if (motion())
    gsap.from(target, {
      opacity: 0.2,
      y: 8,
      duration: 0.34,
      stagger: 0.025,
      ease: "power2.out",
      clearProps: "opacity,transform",
      overwrite: "auto",
    });
}
export function entrance() {
  if (!motion()) return;
  const ctx = gsap.context(() => {
    gsap.from("header .brand,#menu,.tools", {
      y: -9,
      opacity: 0.2,
      stagger: 0.06,
      duration: 0.45,
    });
    gsap.from(".lead>*", {
      y: 20,
      opacity: 0.25,
      duration: 0.65,
      stagger: 0.07,
      ease: "power3.out",
    });
    gsap.from(".window img", {
      scale: 1.06,
      duration: 1.4,
      ease: "power2.out",
    });
    if (!window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    if (innerWidth < 760) return;
    gsap.fromTo(
      ".arch",
      { y: 0 },
      {
        y: 26,
        scrollTrigger: {
          trigger: "#home",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      },
    );
    gsap.from(".outline path", {
      strokeDasharray: 420,
      strokeDashoffset: 420,
      duration: 1.4,
    });
    document.querySelectorAll(".band:not([hidden])").forEach((el) => {
      gsap.from(el.querySelector("h2"), {
        y: 24,
        opacity: 0.35,
        duration: 0.6,
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    });
    gsap.from(".stack a,.stories a", {
      clipPath: "inset(0 0 38% 0)",
      stagger: 0.08,
      duration: 0.75,
      scrollTrigger: { trigger: "#feature", start: "top 94%", once: true },
    });
    gsap.from("#gallery .card:nth-child(-n+8)", {
      opacity: 0.4,
      y: 18,
      stagger: 0.045,
      scrollTrigger: { trigger: "#gallery", start: "top 94%", once: true },
    });
  });
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
    "change",
    () => ctx.revert(),
    { once: true },
  );
}
