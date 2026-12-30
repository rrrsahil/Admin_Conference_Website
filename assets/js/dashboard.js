/* jshint esversion: 6 */
/**
 * dashboard.js — Live clock, welcome date, and stat counter animations
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ── Live Date & Time ── */
  function updateClock() {
    const clockEl = document.getElementById("liveClock");
    const todayEl = document.getElementById("todayDate");
    const now = new Date();
    if (clockEl) {
      clockEl.textContent = now.toLocaleString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    if (todayEl) {
      todayEl.textContent = now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    }
  }
  updateClock();
  setInterval(updateClock, 60000);

  /* ── Counter Animation ── */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute("data-target") || el.textContent, 10);
    if (isNaN(target)) return;
    if (prefersReducedMotion) {
      el.textContent = target.toLocaleString();
      return;
    }
    const duration = 900;
    const startTime = performance.now();

    function frame(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased).toLocaleString();
      if (progress < 1) {
        requestAnimationFrame(frame);
      }
    }
    requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    document
      .querySelectorAll(".stat-card-value[data-target]")
      .forEach(function (el) {
        observer.observe(el);
      });
  }
})();
