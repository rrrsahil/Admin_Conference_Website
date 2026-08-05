/* jshint esversion: 6 */
/**
 * dashboard.js — Live clock, stat counters, chart placeholder
 */

(function () {
  'use strict';

  /* ── Live Date/Time ── */
  function updateClock() {
    const el = document.getElementById('liveClock');
    if (!el) return;
    const now = new Date();
    el.textContent = now.toLocaleString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }
  updateClock();
  setInterval(updateClock, 60000);

  /* ── Counter Animation ── */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target') || el.textContent, 10);
    if (isNaN(target)) return;
    const duration = 1200;
    const step     = target / (duration / 16);
    let current    = 0;
    const timer    = setInterval(function () {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = Math.round(current).toLocaleString();
    }, 16);
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-card-value[data-target]').forEach(function (el) {
    observer.observe(el);
  });

  /* ── Modal Handlers ── */
  window.openModal  = function (id) {
    const m = document.getElementById(id);
    if (m) m.classList.add('active');
  };
  window.closeModal = function (id) {
    const m = document.getElementById(id);
    if (m) m.classList.remove('active');
  };
  document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) backdrop.classList.remove('active');
    });
  });
})();
