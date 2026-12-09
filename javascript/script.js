"use strict";

/* ---------- Datos y traducciones ---------- */
const translations = {
  es: {
    nav_products: "Productos", nav_story: "Historia", nav_contact: "Contacto",
    lang_label: "Idioma", theme_label: "Cambiar tema",
    hero_title: "Pan de masa madre, horneado cada madrugada",
    hero_text: "Harina local, 24 horas de fermentación y nada de prisas. Desde 1987 en Algeciras.",
    open_label: "Abierto hoy:", closed: "Cerrado hoy",
    products_title: "Lo que sale del horno",
    cat_all: "Todo", cat_bread: "Panes", cat_sweet: "Dulces",
    story_title: "Nuestra historia",
    story_text: "Empezamos con un horno de leña y un solo pan. Hoy seguimos amasando a mano, con la misma masa madre que mantiene viva tres generaciones de la familia.",
    contact_title: "Haz tu encargo",
    f_name: "Nombre", f_email: "Correo", f_msg: "¿Qué te apetece?", f_send: "Enviar encargo",
    err_fill: "Revisa los campos marcados.", err_email: "Escribe un correo válido.",
    ok_sent: "¡Gracias, {name}! Te respondemos hoy mismo."
  },
  en: {
    nav_products: "Products", nav_story: "Our story", nav_contact: "Contact",
    lang_label: "Language", theme_label: "Toggle theme",
    hero_title: "Sourdough bread, baked every dawn",
    hero_text: "Local flour, 24 hours of fermentation and no rush. Serving Algeciras since 1987.",
    open_label: "Open today:", closed: "Closed today",
    products_title: "Fresh from the oven",
    cat_all: "All", cat_bread: "Breads", cat_sweet: "Sweets",
    story_title: "Our story",
    story_text: "We started with a wood-fired oven and a single loaf. We still knead by hand, using the same starter that has kept three generations of the family going.",
    contact_title: "Place an order",
    f_name: "Name", f_email: "Email", f_msg: "What are you craving?", f_send: "Send order",
    err_fill: "Please check the highlighted fields.", err_email: "Enter a valid email.",
    ok_sent: "Thanks, {name}! We'll reply today."
  }
};

const products = [
  { cat: "bread", price: 3.2, name: { es: "Hogaza de masa madre", en: "Sourdough loaf" },
    desc: { es: "Corteza crujiente y miga abierta.", en: "Crisp crust, open crumb." } },
  { cat: "bread", price: 3.8, name: { es: "Pan de centeno", en: "Rye bread" },
    desc: { es: "Denso, con semillas de comino.", en: "Dense, with caraway seeds." } },
  { cat: "bread", price: 2.4, name: { es: "Barra rústica", en: "Rustic baguette" },
    desc: { es: "Ideal para bocadillos.", en: "Perfect for sandwiches." } },
  { cat: "sweet", price: 1.9, name: { es: "Napolitana de crema", en: "Custard pastry" },
    desc: { es: "Hojaldre relleno cada mañana.", en: "Filled fresh every morning." } },
  { cat: "sweet", price: 2.5, name: { es: "Magdalena de naranja", en: "Orange muffin" },
    desc: { es: "Con ralladura de naranja natural.", en: "With fresh orange zest." } },
  { cat: "sweet", price: 2.2, name: { es: "Torta de aceite", en: "Olive oil cake" },
    desc: { es: "Receta tradicional andaluza.", en: "Traditional Andalusian recipe." } }
];

// Horario por día (0 = domingo)
const hours = { 0: null, 1: "07:00–20:00", 2: "07:00–20:00", 3: "07:00–20:00",
                4: "07:00–20:00", 5: "07:00–20:00", 6: "08:00–14:00" };

/* ---------- Estado ---------- */
const state = {
  lang: localStorage.getItem("lang") ||
        (navigator.language.startsWith("en") ? "en" : "es"),
  theme: document.documentElement.dataset.theme,
  filter: "all"
};
const t = key => translations[state.lang][key];

/* ---------- Renderizado ---------- */
function renderStatic() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.getElementById("theme-toggle").setAttribute("aria-label", t("theme_label"));
  document.getElementById("lang").value = state.lang;
  document.getElementById("today-hours").textContent = hours[new Date().getDay()] || t("closed");
}

function renderFilters() {
  const box = document.getElementById("filters");
  box.innerHTML = "";
  ["all", "bread", "sweet"].forEach(cat => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = t("cat_" + cat);
    b.setAttribute("aria-pressed", String(state.filter === cat));
    b.addEventListener("click", () => { state.filter = cat; renderFilters(); renderProducts(); });
    box.appendChild(b);
  });
}

function renderProducts() {
  const list = document.getElementById("product-list");
  const fmt = new Intl.NumberFormat(state.lang === "es" ? "es-ES" : "en-GB",
    { style: "currency", currency: "EUR" });
  list.innerHTML = "";
  products
    .filter(p => state.filter === "all" || p.cat === state.filter)
    .forEach(p => {
      const li = document.createElement("li");
      li.innerHTML = `<h3></h3><p></p><span class="price"></span>`;
      li.querySelector("h3").textContent = p.name[state.lang];
      li.querySelector("p").textContent = p.desc[state.lang];
      li.querySelector(".price").textContent = fmt.format(p.price);
      list.appendChild(li);
    });
}

function renderAll() { renderStatic(); renderFilters(); renderProducts(); }

/* ---------- Tema ---------- */
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("theme", theme);
  document.getElementById("theme-toggle").textContent = theme === "dark" ? "☀️" : "🌙";
}
document.getElementById("theme-toggle").addEventListener("click", () =>
  applyTheme(state.theme === "dark" ? "light" : "dark"));

/* ---------- Idioma ---------- */
document.getElementById("lang").addEventListener("change", e => {
  state.lang = e.target.value;
  localStorage.setItem("lang", state.lang);
  renderAll();
});

/* ---------- Formulario ---------- */
document.getElementById("order-form").addEventListener("submit", e => {
  e.preventDefault();
  const form = e.target, status = document.getElementById("form-status");
  const fields = [form.name, form.email, form.msg];
  let ok = true;
  fields.forEach(f => {
    const valid = f.value.trim().length >= (f === form.name ? 2 : 1);
    f.classList.toggle("invalid", !valid);
    if (!valid) ok = false;
  });
  if (ok && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value)) {
    form.email.classList.add("invalid");
    status.textContent = t("err_email");
    return;
  }
  if (!ok) { status.textContent = t("err_fill"); return; }
  status.textContent = t("ok_sent").replace("{name}", form.name.value.trim());
  form.reset();
});

/* ---------- Inicio ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
applyTheme(state.theme);
renderAll();
