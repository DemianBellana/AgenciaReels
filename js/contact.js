/* ==========================================================================
   CENIT Studio — Contact Form Validation, Interactive States & WhatsApp Link
   ========================================================================== */

(function (app) {
  "use strict";

  const WHATSAPP_NUMBER = "5491168762658";

  function buildWhatsAppUrl(payload) {
    const lines = [
      "Hola equipo de CENIT, quiero solicitar un presupuesto.",
      payload.nombre ? "Nombre: " + payload.nombre : "",
      payload.negocio ? "Negocio / Marca: " + payload.negocio : "",
      payload.servicio ? "Servicio: " + payload.servicio : "",
      payload.mensaje ? "Proyecto: " + payload.mensaje : "",
    ].filter(Boolean);

    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  function initContactForm() {
    const form = document.querySelector("[data-contact-form]");
    const submitBtn = document.querySelector("[data-submit-btn]");
    const feedback = document.querySelector("[data-form-feedback]");
    const feedbackWhatsApp = document.querySelector("[data-feedback-whatsapp]");
    const resetBtn = document.querySelector("[data-form-reset]");
    const primaryWhatsApp = document.querySelector("[data-whatsapp-cta]");

    if (!form) return;

    const fields = {
      nombre: form.querySelector("#nombre"),
      negocio: form.querySelector("#negocio"),
      servicio: form.querySelector("#servicio"),
      mensaje: form.querySelector("#mensaje"),
    };

    const rules = {
      nombre: function (value) {
        if (!value.trim()) return "Ingresá tu nombre para poder dirigirnos a vos.";
        if (value.trim().length < 2) return "El nombre debe tener al menos 2 caracteres.";
        return "";
      },
      negocio: function (value) {
        if (!value.trim()) return "Indicá el nombre de tu negocio, marca o emprendimiento.";
        return "";
      },
      servicio: function (value) {
        if (!value.trim()) return "Seleccioná el servicio que necesitás.";
        return "";
      },
      mensaje: function (value) {
        if (!value.trim()) return "Contanos brevemente sobre tu proyecto, fecha o ubicación.";
        if (value.trim().length < 12) return "Sumá un poco más de contexto (al menos 12 caracteres).";
        return "";
      },
    };

    function getFieldWrapper(input) {
      return input ? input.closest(".field") : null;
    }

    function validateField(name) {
      const input = fields[name];
      const wrapper = getFieldWrapper(input);
      if (!input || !wrapper) return true;

      const errorSlot = wrapper.querySelector(".field__error");
      const errorMessage = rules[name] ? rules[name](input.value) : "";

      if (errorMessage) {
        wrapper.classList.add("has-error");
        wrapper.classList.remove("is-valid");
        input.setAttribute("aria-invalid", "true");
        if (errorSlot) errorSlot.textContent = errorMessage;
        return false;
      }

      wrapper.classList.remove("has-error");
      wrapper.classList.add("is-valid");
      input.setAttribute("aria-invalid", "false");
      if (errorSlot) errorSlot.textContent = "";
      return true;
    }

    function syncWhatsAppButton() {
      if (!primaryWhatsApp) return;
      primaryWhatsApp.href = buildWhatsAppUrl({
        nombre: fields.nombre ? fields.nombre.value.trim() : "",
        negocio: fields.negocio ? fields.negocio.value.trim() : "",
        servicio: fields.servicio ? fields.servicio.value.trim() : "",
        mensaje: fields.mensaje ? fields.mensaje.value.trim() : "",
      });
    }

    Object.keys(fields).forEach(function (name) {
      const input = fields[name];
      const wrapper = getFieldWrapper(input);
      if (!input || !wrapper) return;

      input.addEventListener("focus", function () {
        wrapper.classList.add("is-focused");
      });

      input.addEventListener("blur", function () {
        wrapper.classList.remove("is-focused");
        if (input.value.trim() || wrapper.classList.contains("has-error")) {
          validateField(name);
        }
      });

      input.addEventListener("input", function () {
        if (wrapper.classList.contains("has-error")) {
          validateField(name);
        }
        syncWhatsAppButton();
      });

      input.addEventListener("change", function () {
        validateField(name);
        syncWhatsAppButton();
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      let firstInvalid = null;
      let allValid = true;

      Object.keys(fields).forEach(function (name) {
        const valid = validateField(name);
        if (!valid) {
          allValid = false;
          if (!firstInvalid) firstInvalid = fields[name];
        }
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const payload = {
        nombre: fields.nombre.value.trim(),
        negocio: fields.negocio.value.trim(),
        servicio: fields.servicio.value.trim(),
        mensaje: fields.mensaje.value.trim(),
      };

      if (submitBtn) {
        submitBtn.classList.add("is-loading");
        submitBtn.disabled = true;
        submitBtn.querySelector("[data-submit-label]").textContent = "Enviando solicitud...";
      }

      // Simulated submission transition for static frontend
      window.setTimeout(function () {
        if (submitBtn) {
          submitBtn.classList.remove("is-loading");
          submitBtn.disabled = false;
          submitBtn.querySelector("[data-submit-label]").textContent = "Solicitar presupuesto";
        }

        if (feedbackWhatsApp) {
          feedbackWhatsApp.href = buildWhatsAppUrl(payload);
        }

        form.hidden = true;
        if (feedback) {
          feedback.classList.add("is-visible");
          feedback.setAttribute("tabindex", "-1");
          feedback.focus();
        }
      }, 650);
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        Object.keys(fields).forEach(function (name) {
          const wrapper = getFieldWrapper(fields[name]);
          if (wrapper) {
            wrapper.classList.remove("has-error", "is-valid", "is-focused");
            const errorSlot = wrapper.querySelector(".field__error");
            if (errorSlot) errorSlot.textContent = "";
          }
          if (fields[name]) fields[name].removeAttribute("aria-invalid");
        });
        syncWhatsAppButton();
        if (feedback) feedback.classList.remove("is-visible");
        form.hidden = false;
        if (fields.nombre) fields.nombre.focus();
      });
    }

    syncWhatsAppButton();
  }

  app.initContactForm = initContactForm;
})(window.CenitApp = window.CenitApp || {});
