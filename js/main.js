/* ==========================================================================
   CENIT Studio — Application Entry Point
   ========================================================================== */

(function (app) {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    if (typeof app.initNavigation === "function") app.initNavigation();
    if (typeof app.initReveal === "function") app.initReveal();
    if (typeof app.initMedia === "function") app.initMedia();
    if (typeof app.initContactForm === "function") app.initContactForm();
  });
})(window.CenitApp = window.CenitApp || {});
