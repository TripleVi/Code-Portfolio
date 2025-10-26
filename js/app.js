const $ = (s, c = document) => c.querySelector(s),
  $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

// Theme toggle
const themeToggle = $("#themeToggle");
const applyTheme = (m) => {
  document.body.classList.toggle("theme--light", m === "light");
  document.body.classList.toggle("theme--dark", m !== "light");
  themeToggle.innerHTML =
    m === "light"
      ? '<i class="bi bi-moon-stars"></i>'
      : '<i class="bi bi-sun"></i>';
  localStorage.setItem("theme", m);
};
const stored = localStorage.getItem("theme");
applyTheme(stored || "dark");
themeToggle.addEventListener("click", () => {
  const isLight = document.body.classList.contains("theme--light");
  applyTheme(isLight ? "dark" : "light");
});

// Hamburger
const hb = $("#hamburgerBtn"),
  nav = $("#primaryNav");
hb.addEventListener("click", () => {
  nav.classList.toggle("nav--open");
});
// Close after click in mobile
$$("#primaryNav .nav__link").forEach((a) =>
  a.addEventListener("click", () => {
    if (window.innerWidth <= 768) {
      nav.classList.remove("nav--open");
    }
  })
);

// Hide header on scroll down, show on scroll up; also close menu if scrolling down
const header = $(".header");
let lastY = window.scrollY;
window.addEventListener(
  "scroll",
  () => {
    const y = window.scrollY;
    const down = y > lastY;
    if (down && nav.classList.contains("nav--open")) {
      nav.classList.remove("nav--open");
    }
    header.classList.toggle("header--hidden", down && y > 10);
    header.classList.toggle("header--scrolled", y > 10);
    lastY = y;
  },
  { passive: true }
);

// Smooth scroll to Projects
const btn = $("#viewWorkBtn"),
  target = $("#projects");
if (btn && target) {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth" });
  });
}

// Form validate
const form = $("#contactForm"),
  nameI = $("#name"),
  emailI = $("#email"),
  msgI = $("#message"),
  nameE = $("#nameError"),
  emailE = $("#emailError"),
  msgE = $("#messageError"),
  ok = $("#formSuccess");

const inputs = $$(".form__input");
inputs[0].addEventListener("input", () => {
  setErr(nameE, "");
  mark(nameI, false);
});
inputs[1].addEventListener("input", () => {
  setErr(emailE, "");
  mark(emailI, false);
});
inputs[2].addEventListener("input", () => {
  setErr(msgE, "");
  mark(msgI, false);
});

// Fill in the form with data from localstorage
// const saved = JSON.parse(localStorage.getItem("contactForm") || "{}");
// if (saved.name) nameI.value = saved.name;
// if (saved.email) emailI.value = saved.email;
// if (saved.message) msgI.value = saved.message;

const badEmail = (v) => !(v.includes("@") && v.includes(".com"));
const setErr = (el, msg) => {
  el.textContent = msg || "";
};
const mark = (f, b) => {
  f.classList.toggle("is-invalid", b);
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  let valid = true;
  const emailVal = emailI.value.trim();
  const msgVal = msgI.value.trim();

  if (!nameI.value.trim()) {
    setErr(nameE, "Vui lòng nhập tên.");
    mark(nameI, true);
    valid = false;
  } else {
    setErr(nameE, "");
    mark(nameI, false);
  }
  if (!emailVal) {
    setErr(emailE, "Vui lòng nhập email.");
    mark(emailI, true);
    valid = false;
  } else if (badEmail(emailVal)) {
    setErr(emailE, 'Email chưa hợp lệ (cần có "@" và ".com").');
    mark(emailI, true);
    valid = false;
  } else {
    setErr(emailE, "");
    mark(emailI, false);
  }

  if (!msgVal) {
    setErr(msgE, "Vui lòng nhập tin nhắn.");
    mark(msgI, true);
    valid = false;
  } else if (msgVal.length < 10) {
    setErr(msgE, "Tin nhắn cần ít nhất 10 ký tự.");
    mark(msgI, true);
    valid = false;
  } else {
    setErr(msgE, "");
    mark(msgI, false);
  }

  if (valid) {
    localStorage.setItem(
      "contactForm",
      JSON.stringify({
        name: nameI.value.trim(),
        email: emailVal,
        message: msgVal,
      })
    );
    ok.classList.remove("u-hide");
    form.reset();
    [nameI, emailI, msgI].forEach((f) => mark(f, false));
  } else {
    ok.classList.add("u-hide");
  }
});

// Reveal on scroll
const io = new IntersectionObserver(
  (es) => {
    for (const e of es) {
      if (e.isIntersecting) e.target.classList.add("is-visible");
    }
  },
  { threshold: 0.15 }
);
$$(".reveal").forEach((el) => io.observe(el));

// Scrollspy: highlight current section nav item
const sections = ["home", "about", "projects", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);
const linkMap = new Map();
$$("#primaryNav .nav__link").forEach((a) => {
  const hash = a.getAttribute("href").replace("#", "");
  linkMap.set(hash, a);
});
function setActive(hash) {
  $$("#primaryNav .nav__link").forEach((a) => a.classList.remove("is-active"));
  if (linkMap.has(hash)) linkMap.get(hash).classList.add("is-active");
}
const spy = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((e) => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) {
      setActive(visible.target.id);
    }
  },
  { rootMargin: "-20% 0px -60% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
);
sections.forEach((sec) => spy.observe(sec));
window.addEventListener("hashchange", () => {
  const h = location.hash.replace("#", "") || "home";
  setActive(h);
});
$$("#primaryNav .nav__link").forEach((a) =>
  a.addEventListener("click", () => {
    const h = a.getAttribute("href").replace("#", "");
    setActive(h);
  })
);
setActive((location.hash || "#home").replace("#", ""));
