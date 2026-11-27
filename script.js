/* =========================================================
   Eco Lagos Recycling Hub — site settings and behaviour
   ========================================================= */

/* ---------- 1. SETTINGS YOU CAN EDIT ---------- */

// WhatsApp number that receives pickup requests
// (international format: 234 + number without the first 0)
const WHATSAPP_NUMBER = "2349135806684";

// Materials and prices (₦ per kg).
// Use price: null to show "Call for price".
// To add a material, copy a line and change the values.
const MATERIALS = [
  { id: "pet",    name: "PET bottles", examples: "Water & soft drink bottles",  price: 200  },
  { id: "carton", name: "Dry cartons", examples: "Boxes and cartons, kept dry", price: null },
  { id: "cans",   name: "Cans",        examples: "Drink cans",                  price: null }
];

// Areas shown in the booking form. Keep "Other" last.
const AREAS = [
  "Ikeja", "Agege", "Ifako-Ijaiye", "Alimosho", "Oshodi-Isolo", "Mushin",
  "Kosofe", "Shomolu", "Lagos Mainland", "Surulere", "Apapa", "Ajeromi-Ifelodun",
  "Lagos Island", "Eti-Osa", "Amuwo-Odofin", "Ojo", "Ikorodu", "Ogun State", "Other"
];

// Weight at which customers get full price anywhere
const FULL_PRICE_KG = 500;


/* ---------- 2. SITE BEHAVIOUR (no need to edit) ---------- */

const $ = (id) => document.getElementById(id);
const naira = (n) => "₦" + Math.round(n).toLocaleString("en-NG");
const findMaterial = (id) => MATERIALS.find((m) => m.id === id);

// Mobile menu
const menuBtn = $("menuBtn");
const nav = $("mainNav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
nav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  })
);

// Footer year
$("year").textContent = new Date().getFullYear();

// Example weigh ticket in the hero
const pet = findMaterial("pet");
if (pet && pet.price) {
  document.querySelectorAll(".pet-rate").forEach((el) => (el.textContent = pet.price));
  $("ticketTotal").textContent = naira(46.5 * pet.price);
}

// Price table
$("priceRows").innerHTML = MATERIALS.map((m) => `
  <tr>
    <td>${m.name}</td>
    <td class="ex">${m.examples}</td>
    <td class="p">${m.price == null ? "Call for price" : m.price.toLocaleString("en-NG")}</td>
  </tr>`).join("");

// Payout calculator
const calcMaterial = $("calcMaterial");
const calcKg = $("calcKg");
calcMaterial.innerHTML = MATERIALS.map((m) => `<option value="${m.id}">${m.name}</option>`).join("");

function updateCalc() {
  const kg = parseFloat(calcKg.value) || 0;
  const m = findMaterial(calcMaterial.value);
  const note = $("calcNote");
  if (m.price == null) {
    $("calcOut").textContent = "Call us";
    note.textContent = `Call or WhatsApp us for today's price on ${m.name.toLowerCase()}.`;
    note.className = "calc-note";
    return;
  }
  $("calcOut").textContent = naira(kg * m.price);
  if (kg >= FULL_PRICE_KG) {
    note.textContent = `${FULL_PRICE_KG} kg or more: you get the full base price wherever you are.`;
    note.className = "calc-note full";
  } else {
    note.textContent = `Under ${FULL_PRICE_KG} kg: pickup price is negotiable, based on how much you have and your location.`;
    note.className = "calc-note";
  }
}
calcMaterial.addEventListener("change", updateCalc);
calcKg.addEventListener("input", updateCalc);
updateCalc();

// Booking form
const fArea = $("fArea");
const fOtherWrap = $("fOtherWrap");
const fOther = $("fOther");

fArea.innerHTML = '<option value="">Choose your area</option>' +
  AREAS.map((a) => `<option>${a}</option>`).join("");
fArea.addEventListener("change", () => {
  fOtherWrap.hidden = fArea.value !== "Other";
  if (!fOtherWrap.hidden) fOther.focus();
});

$("fMaterials").innerHTML = MATERIALS.map((m) =>
  `<label><input type="checkbox" id="mat-${m.id}" value="${m.name}">${m.name}</label>`
).join("");

// No past dates
$("fDate").min = new Date().toISOString().split("T")[0];

$("pickupForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("fName").value.trim();
  const phone = $("fPhone").value.trim();
  const kg = parseFloat($("fKg").value);
  const area = fArea.value === "Other" ? fOther.value.trim() : fArea.value;
  const materials = [...document.querySelectorAll("#fMaterials input:checked")].map((i) => i.value);
  const date = $("fDate").value;

  const missing = [];
  if (!name) missing.push("your name");
  if (!phone) missing.push("phone number");
  if (!area) missing.push(fArea.value === "Other" ? "your location" : "your area");
  if (!(kg > 0)) missing.push("weight in kg");
  if (!materials.length) missing.push("at least one material");

  const err = $("fErr");
  if (missing.length) {
    err.textContent = "Please add " + missing.join(", ") + ".";
    err.hidden = false;
    $("fOk").hidden = true;
    return;
  }
  err.hidden = true;

  const prettyDate = date
    ? new Date(date + "T00:00").toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    : "Any day";

  const message =
    "Hello Eco Lagos Recycling Hub, I'd like to book a pickup.\n\n" +
    `Name: ${name}\n` +
    `Phone: ${phone}\n` +
    `Area: ${area}\n` +
    `Materials: ${materials.join(", ")}\n` +
    `Weight: ${kg} kg\n` +
    `Preferred day: ${prettyDate}`;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  $("fOkLink").href = url;
  $("fOk").hidden = false;

  const win = window.open(url, "_blank");
  if (!win) window.location.href = url;
});
