/* jshint esversion: 6 */
/**
 * sidebar.js — Handles sidebar open/close on mobile + active link highlighting
 */

(function () {
  "use strict";

  const sidebar = document.querySelector(".sidebar");
  const overlay = document.querySelector(".sidebar-overlay");
  const hamburger = document.querySelector(".hamburger-btn");
  const closeBtn = document.querySelector(".sidebar-close-btn");

  function openSidebar() {
    if (!sidebar) return;
    sidebar.classList.add("open");
    if (overlay) overlay.classList.add("active");
    if (hamburger) hamburger.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function closeSidebar() {
    if (!sidebar) return;
    sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("active");
    if (hamburger) hamburger.classList.remove("active");
    document.body.style.overflow = "";
  }

  if (hamburger) hamburger.addEventListener("click", openSidebar);
  if (overlay) overlay.addEventListener("click", closeSidebar);
  if (closeBtn) closeBtn.addEventListener("click", closeSidebar);

  // Close on Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSidebar();
  });

  // Auto-close on desktop resize
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 1024) closeSidebar();
  });

  // Highlight active nav item
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".sidebar-item").forEach(function (link) {
    const href = link.getAttribute("href");
    if (href && href === currentPath) {
      link.classList.add("active");
    }
  });
})();
