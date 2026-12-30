/* jshint esversion: 6 */
/**
 * utils.js — Shared UI utilities: toasts, modals, notifications, and helpers
 */

(function () {
  "use strict";

  /* ── Toast Notifications ── */
  function createToastContainer() {
    const el = document.createElement("div");
    el.className = "toast-container";
    el.setAttribute("aria-live", "polite");
    el.setAttribute("aria-atomic", "true");
    document.body.appendChild(el);
    return el;
  }

  function showToast(msg, type) {
    const variant = type || "info";
    const icons = {
      success: "fa-circle-check",
      error: "fa-circle-xmark",
      warning: "fa-triangle-exclamation",
      info: "fa-circle-info",
    };
    const container =
      document.querySelector(".toast-container") || createToastContainer();
    const toast = document.createElement("div");
    toast.className = "toast " + variant;
    toast.setAttribute("role", "status");

    const icon = document.createElement("i");
    icon.className = "fa-solid " + (icons[variant] || icons.info);

    const text = document.createElement("span");
    text.textContent = msg;

    toast.appendChild(icon);
    toast.appendChild(text);
    container.appendChild(toast);

    setTimeout(function () {
      toast.classList.add("toast-leaving");
      setTimeout(function () {
        toast.remove();
      }, 300);
    }, 3200);
  }

  window.showToast = showToast;

  /* ── Modal Helpers ── */
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
    const focusTarget = modal.querySelector(
      "input:not([type='hidden']), select, textarea, button.modal-close"
    );
    if (focusTarget) {
      setTimeout(function () {
        focusTarget.focus();
      }, 50);
    }
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove("active");
    if (!document.querySelector(".modal-backdrop.active")) {
      document.body.style.overflow = "";
    }
  }

  window.openModal = openModal;
  window.closeModal = closeModal;

  document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) {
        closeModal(backdrop.id);
      }
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      document
        .querySelectorAll(".modal-backdrop.active")
        .forEach(function (modal) {
          closeModal(modal.id);
        });
    }
  });

  /* ── Header Notifications & Global Search ── */
  document.querySelectorAll(".header-action-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const dot = btn.querySelector(".badge-dot");
      if (dot) dot.style.display = "none";
      showToast("You have 3 pending papers awaiting review.", "info");
    });
  });

  document.querySelectorAll(".header-search input").forEach(function (input) {
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        const query = this.value.trim();
        if (!query) return;
        const pageSearch =
          document.getElementById("userSearch") ||
          document.getElementById("paperSearch");
        if (pageSearch) {
          pageSearch.value = query;
          pageSearch.dispatchEvent(new Event("input"));
          pageSearch.focus();
        } else {
          showToast('Searching for "' + query + '"...', "info");
        }
      }
    });
  });

  /* ── HTML Escaping ── */
  window.escHtml = function (str) {
    const div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  };
})();
