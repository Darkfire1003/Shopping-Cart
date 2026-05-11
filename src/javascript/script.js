document.addEventListener("DOMContentLoaded", function () {
  /* ── Burgermenü ── */
  const burgerBtn = document.getElementById("burger");
  const navBar = document.getElementById("navBar");

  if (burgerBtn && navBar) {
    burgerBtn.addEventListener("click", function () {
      const isActive = burgerBtn.classList.toggle("is-active");
      navBar.classList.toggle("hidden");
      burgerBtn.setAttribute("aria-expanded", isActive ? "true" : "false");
      burgerBtn.setAttribute(
        "aria-label",
        isActive ? "Navigationsmenü schließen" : "Navigationsmenü öffnen",
      );
    });
  }

  /* ── Kontaktformular ein-/ausblenden ── */
  const toggleFormBtn = document.getElementById("toggleFormBtn");
  const contactFormSection = document.getElementById("contactFormSection");

  if (toggleFormBtn && contactFormSection) {
    toggleFormBtn.addEventListener("click", function () {
      const isHidden = contactFormSection.hidden;

      contactFormSection.hidden = !isHidden;
      contactFormSection.setAttribute(
        "aria-hidden",
        isHidden ? "false" : "true",
      );
      toggleFormBtn.setAttribute("aria-expanded", isHidden ? "true" : "false");

      if (isHidden) {
        contactFormSection.scrollIntoView({ behavior: "smooth" });
        /* Fokus auf h2 setzen – Screenreader liest Abschnitt an (WCAG 2.4.3) */
        const heading = document.getElementById("contact-heading");
        if (heading) {
          heading.setAttribute("tabindex", "-1");
          heading.focus();
        }
      }
    });
  }

  /* ── Formular: Absenden ── */
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", handleFormSubmit);
  }

  /* ── Formular: Zurücksetzen ── */
  const resetBtn = document.getElementById("resetBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", resetForm);
  }

  /* ── Popup: Schließen-Button ── */
  const popupClose = document.getElementById("popupClose");
  if (popupClose) {
    popupClose.addEventListener("click", closePopup);
  }
});

/* ══════════════════════════════════════════════════════════
   FORMULAR-VALIDIERUNG 
══════════════════════════════════════════════════════════ */

function validateForm() {
  let valid = true;

  /* Name */
  const name = document.getElementById("inputName");
  const nameErr = document.getElementById("inputName-errorBox");
  if (!name.value.trim()) {
    showFieldError(name, nameErr);
    valid = false;
  } else {
    hideFieldError(name, nameErr);
  }

  /* E-Mail */
  const email = document.getElementById("inputEmail");
  const emailErr = document.getElementById("inputEmail-errorBox");
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.value.trim() || !emailRegex.test(email.value.trim())) {
    showFieldError(email, emailErr);
    valid = false;
  } else {
    hideFieldError(email, emailErr);
  }

  /* Datenschutz-Checkbox */
  const privacy = document.getElementById("privacyCheck");
  const privacyErr = document.getElementById("privacyCheck-errorBox");
  if (!privacy.checked) {
    privacyErr.hidden = false;
    privacy.setAttribute("aria-invalid", "true");
    valid = false;
  } else {
    privacyErr.hidden = true;
    privacy.removeAttribute("aria-invalid");
  }

  return valid;
}

function showFieldError(input, errBox) {
  errBox.hidden = false;
  input.setAttribute("aria-invalid", "true");
  input.classList.add("border-red-400");
}

function hideFieldError(input, errBox) {
  errBox.hidden = true;
  input.removeAttribute("aria-invalid");
  input.classList.remove("border-red-400");
}

/* ══════════════════════════════════════════════════════════
   FORMULAR ABSENDEN
══════════════════════════════════════════════════════════ */

function handleFormSubmit(event) {
  event.preventDefault();

  /* Banner zurücksetzen */
  const errBanner = document.getElementById("formErrors");
  const errBannerText = document.getElementById("formErrorsText");
  const okBanner = document.getElementById("formSuccess");
  errBanner.hidden = true;
  okBanner.hidden = true;

  const valid = validateForm();

  if (!valid) {
    errBannerText.textContent = "Bitte fülle alle Pflichtfelder korrekt aus.";
    errBanner.hidden = false;

    /* Fokus zum ersten ungültigen Feld (WCAG 3.3.3) */
    const firstInvalid = document.querySelector("[aria-invalid='true']");
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  /* Daten sammeln */
  const data = {
    name: document.getElementById("inputName").value.trim(),
    email: document.getElementById("inputEmail").value.trim(),
    subject: document.getElementById("inputSubject").value.trim() || "–",
    message: document.getElementById("inputMessage").value.trim() || "–",
    contactMethod:
      document.querySelector('input[name="contactMethod"]:checked').value ===
      "email"
        ? "Per E-Mail"
        : "Per Telefon",
  };

  openPopup(data);
}

/* ══════════════════════════════════════════════════════════
   POPUP 
══════════════════════════════════════════════════════════ */

let lastFocus = null;

function openPopup(data) {
  const popup = document.getElementById("formPopup");
  const content = document.getElementById("popup-content");

  /* Inhalt aufbauen – dl/dt/dd für strukturierte Darstellung */
  content.innerHTML = `
    <dl class="divide-y divide-slate-100">
      <div class="flex flex-col py-2">
        <dt class="text-xs font-semibold text-slate-400 uppercase tracking-wide">Name</dt>
        <dd class="text-slate-800 font-medium">${escapeHtml(data.name)}</dd>
      </div>
      <div class="flex flex-col py-2">
        <dt class="text-xs font-semibold text-slate-400 uppercase tracking-wide">E-Mail</dt>
        <dd class="text-slate-800 font-medium">${escapeHtml(data.email)}</dd>
      </div>
      <div class="flex flex-col py-2">
        <dt class="text-xs font-semibold text-slate-400 uppercase tracking-wide">Betreff</dt>
        <dd class="text-slate-800 font-medium">${escapeHtml(data.subject)}</dd>
      </div>
      <div class="flex flex-col py-2">
        <dt class="text-xs font-semibold text-slate-400 uppercase tracking-wide">Nachricht</dt>
        <dd class="text-slate-800 font-medium whitespace-pre-line">${escapeHtml(data.message)}</dd>
      </div>
      <div class="flex flex-col py-2">
        <dt class="text-xs font-semibold text-slate-400 uppercase tracking-wide">Bevorzugter Kontaktweg</dt>
        <dd class="text-slate-800 font-medium">${escapeHtml(data.contactMethod)}</dd>
      </div>
    </dl>
  `;

  /* Fokus merken, dann Popup einblenden */
  lastFocus = document.activeElement;
  popup.hidden = false;
  popup.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  /* Event-Listener */
  popup.addEventListener("keydown", trapFocus);
  document.addEventListener("keydown", closeOnEscape);

  /* Fokus auf Schließen-Button setzen (WCAG 2.4.3) */
  document.getElementById("popupClose").focus();
}

function closePopup() {
  const popup = document.getElementById("formPopup");
  popup.hidden = true;
  popup.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  popup.removeEventListener("keydown", trapFocus);
  document.removeEventListener("keydown", closeOnEscape);

  /* Fokus zurückgeben (WCAG 2.4.3) */
  if (lastFocus) lastFocus.focus();

  /* Formular leeren + Erfolgsmeldung */
  resetForm();
  const okBanner = document.getElementById("formSuccess");
  const okBannerText = document.getElementById("formSuccessText");
  okBannerText.textContent =
    "Vielen Dank! Deine Nachricht wurde erfolgreich übermittelt.";
  okBanner.hidden = false;
}

function closeOnEscape(e) {
  if (e.key === "Escape") closePopup();
}

/* Fokus-Falle innerhalb des Dialogs (WCAG 2.1.2) */
function trapFocus(e) {
  if (e.key !== "Tab") return;
  const popup = document.getElementById("formPopup");
  const focusable = Array.from(
    popup.querySelectorAll(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ),
  );
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (e.shiftKey) {
    if (document.activeElement === first) {
      e.preventDefault();
      last.focus();
    }
  } else {
    if (document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

/* ══════════════════════════════════════════════════════════
   FORMULAR ZURÜCKSETZEN
══════════════════════════════════════════════════════════ */

function resetForm() {
  const form = document.getElementById("contactForm");
  if (form) form.reset();

  /* Alle Fehler-Boxen ausblenden */
  document.querySelectorAll(".error-box").forEach(function (el) {
    el.hidden = true;
  });
  document.getElementById("formErrors").hidden = true;

  /* aria-invalid entfernen + rote Border */
  document.querySelectorAll("[aria-invalid]").forEach(function (el) {
    el.removeAttribute("aria-invalid");
    el.classList.remove("border-red-400");
  });
}

/* ══════════════════════════════════════════════════════════
   HILFSFUNKTION: HTML escapen 
══════════════════════════════════════════════════════════ */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const produkte = [
  {
    index: 1,
    name: "Kaffeemaschine",
    imageUrl: "assets/png/pngimg.com - coffee_machine_PNG102211.png",
    preis: 300,
  },
  {
    index: 2,
    name: "Gamepad",
    imageUrl: "assets/png/pngimg.com - gamepad_PNG91.png",
    preis: 50,
  },
  {
    index: 3,
    name: "Roboter",
    imageUrl: "assets/png/pngimg.com - robot_PNG102.png",
    preis: 3000,
  },
  {
    index: 4,
    name: "Mystery Box",
    imageUrl: "assets/png/pngimg.com - treasure_chest_PNG154.png",
    preis: 999,
  },
];

let warenkorb = JSON.parse(localStorage.getItem("warenkorb")) || [];

const container = document.getElementById("alleProdukte");

function produktCard(produkte) {
  return `<div class="flex flex-col items-center justify-center bg-white  ml-5 pb-5 mx-5 shadow-2xl mb-5 rounded-3xl">
            <p class="mb-2 pt-3 font-bold">${produkte.name}</p>
            <img class="h-20 mb-2 aspect-square" src="${produkte.imageUrl}"width="80" height="80" loading="lazy" />
            <p class="mb-2">Preis: € ${produkte.preis}</p>
            <button data-id="${produkte.index}" onclick="zumWarenkorb(this)" class="border w-3/4 rounded-2xl px-3 bg-primary" type="button">
              Zum Warenkorb hinzufügen
            </button>
          </div>`;
}

produkte.forEach((produkte) => {
  container.innerHTML += produktCard(produkte);
});

function zumWarenkorb(btn) {
  const id = parseInt(btn.dataset.id);
  const produkt = produkte.find((p) => p.index === id);
  const vorhandenesItem = warenkorb.find((item) => item.index === id);

  if (vorhandenesItem) {
    vorhandenesItem.menge += 1;
  } else {
    warenkorb.push({ ...produkt, menge: 1 });
  }
  speichernUndRendern();
}

function entfernen(id) {
  warenkorb = warenkorb.filter((item) => item.index !== id);
  speichernUndRendern();
}
function mengeAendern(id, menge) {
  const item = warenkorb.find((item) => item.index === id);
  item.menge = parseInt(menge);
  speichernUndRendern();
}

function warenkorbRendern() {
  const liste = document.getElementById("warenkorbListe");
  const gesamtpreis = document.getElementById("gesamtpreis");

  if (warenkorb.length === 0) {
    liste.innerHTML = `<p class="text-white">Keine Produkte im Warenkorb.</p>`;
    gesamtpreis.textContent = "Gesamt: € 0";
    return;
  }

  liste.innerHTML = warenkorb
    .map(
      (item) => `
    <div class="grid grid-cols-4  items-center justify-even mb-3 border-b pb-2">
      <span class="font-medium">${item.name}</span>
      <select onchange="mengeAendern(${item.index}, this.value)" class="border rounded px-1 mx-2">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 9999].map((n) => `<option value="${n}" ${item.menge === n ? "selected" : ""}>${n}</option>`).join("")}
      </select>
      <span>€ ${item.preis * item.menge}</span>
      <button onclick="entfernen(${item.index})" class="ml-2 text-red-500 font-bold">✕</button>
    </div>
  `,
    )
    .join("");

  const gesamt = warenkorb.reduce(
    (sum, item) => sum + item.preis * item.menge,
    0,
  );
  gesamtpreis.textContent = `Gesamt: € ${gesamt}`;
}

function speichernUndRendern() {
  localStorage.setItem("warenkorb", JSON.stringify(warenkorb));
  warenkorbRendern();
}

warenkorbRendern();
