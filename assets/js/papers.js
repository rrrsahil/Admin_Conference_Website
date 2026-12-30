/* jshint esversion: 6 */
/**
 * papers.js — Loads papers from assets/data/papers.json; preview, PDF download, comments, notify
 */

(function () {
  "use strict";

  let activeStatus = "all";
  let currentPage = 1;
  const pageSize = 8;
  let papersList = [];
  let papersMap = {};
  window.__activePaperId = null;

  const searchInput = document.getElementById("paperSearch");
  const dateFilter = document.getElementById("paperDateFilter");
  const tableBody = document.getElementById("papersTableBody");
  const selectAllCb = document.getElementById("selectAllPapers");

  const statusClassMap = {
    accepted: "badge-success",
    rejected: "badge-danger",
    revision: "badge-info",
    pending: "badge-warning",
  };

  /* ── Fetch & Render Papers from JSON ── */
  function loadPapers() {
    fetch("assets/data/papers.json")
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        papersList = Array.isArray(data) ? data : [];
        papersMap = {};
        papersList.forEach(function (p) {
          papersMap[p.id] = p;
        });
        renderPapers();
      })
      .catch(function () {
        if (tableBody) {
          tableBody.innerHTML =
            '<tr><td colspan="7"><div class="empty-state" style="padding: var(--space-xl)"><i class="fa-solid fa-triangle-exclamation"></i><h4>Unable to load papers.json</h4><p>Please serve the site over HTTP (e.g., Live Server or <code>python -m http.server</code>) to load JSON data.</p></div></td></tr>';
        }
      });
  }

  function renderPapers() {
    if (!tableBody) return;
    tableBody.innerHTML = papersList
      .map(function (p) {
        const primaryAuthor = p.authors[0]?.name || "Unknown Author";
        const coCount = Math.max(0, p.authors.length - 1);
        const coText =
          coCount === 0
            ? "Sole author"
            : "+" + coCount + (coCount === 1 ? " co-author" : " co-authors");
        const stBadge = statusClassMap[p.status] || "badge-warning";
        const stLabel = p.status.charAt(0).toUpperCase() + p.status.slice(1);

        return (
          '<tr class="paper-row" data-paper-id="' + window.escHtml(p.id) + '" data-status="' + window.escHtml(p.status) + '">' +
          '<td><input type="checkbox" class="paper-select-cb" value="' + window.escHtml(p.id) + '" aria-label="Select paper ' + window.escHtml(p.code) + '" /></td>' +
          '<td class="paper-title-cell"><span class="title">' + window.escHtml(p.title) + '</span><span class="id">ID: ' + window.escHtml(p.code) + " · " + p.pages + " pages (PDF)</span></td>" +
          '<td class="paper-authors-cell"><span class="paper-authors-primary">' + window.escHtml(primaryAuthor) + '</span><span class="paper-authors-co">' + coText + "</span></td>" +
          "<td>" + window.escHtml(p.submitted) + "</td>" +
          '<td><span class="badge ' + window.escHtml(p.trackBadge || "badge-info") + '">' + window.escHtml(p.track) + "</span></td>" +
          '<td><span class="badge ' + stBadge + '">' + stLabel + "</span></td>" +
          '<td><div class="table-actions">' +
          '<button class="btn btn-sm btn-outline" onclick="previewPaper(\'' + window.escHtml(p.id) + '\')" title="Preview manuscript" aria-label="Preview manuscript"><i class="fa-solid fa-file-pdf"></i></button>' +
          '<button class="btn btn-sm btn-ghost" onclick="downloadPaper(\'' + window.escHtml(p.id) + '\')" title="Download PDF" aria-label="Download PDF"><i class="fa-solid fa-download"></i></button>' +
          '<button class="btn btn-sm btn-ghost" onclick="openCommentsModal(\'' + window.escHtml(p.id) + '\')" title="Review & comments" aria-label="Review and comments"><i class="fa-solid fa-comments"></i></button>' +
          '<button class="btn btn-sm btn-primary" onclick="openNotifyModal(\'' + window.escHtml(p.id) + '\')" title="Send decision to authors" aria-label="Send decision to authors"><i class="fa-solid fa-paper-plane"></i></button>' +
          '<button class="btn btn-sm btn-success" onclick="acceptPaper(\'' + window.escHtml(p.id) + '\')" title="Accept" aria-label="Accept paper"><i class="fa-solid fa-check"></i></button>' +
          '<button class="btn btn-sm btn-danger" onclick="rejectPaper(\'' + window.escHtml(p.id) + '\')" title="Reject" aria-label="Reject paper"><i class="fa-solid fa-xmark"></i></button>' +
          "</div></td></tr>"
        );
      })
      .join("");

    document.querySelectorAll(".paper-select-cb").forEach(function (cb) {
      cb.addEventListener("change", updateBulkBar);
    });

    updateCounts();
    applyFilters();
    updateBulkBar();
  }

  /* ── Update Status Counts & Sidebar Badge ── */
  function updateCounts() {
    const counts = { all: papersList.length, pending: 0, accepted: 0, revision: 0, rejected: 0 };
    papersList.forEach(function (p) {
      const st = (p.status || "").toLowerCase();
      if (counts[st] !== undefined) counts[st]++;
    });
    const setEl = function (id, val) {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setEl("countAll", counts.all);
    setEl("countPending", counts.pending);
    setEl("countAccepted", counts.accepted);
    setEl("countRevision", counts.revision);
    setEl("countRejected", counts.rejected);
    setEl("sidebarPendingBadge", counts.pending);
  }

  /* ── Combined Filtering & Pagination ── */
  function applyFilters() {
    const q = (searchInput?.value || "").trim().toLowerCase();
    const dateRange = dateFilter?.value || "all";
    const now = new Date("2026-04-25");
    const matchedRows = [];

    document.querySelectorAll(".paper-row").forEach(function (row) {
      const rowStatus = (row.getAttribute("data-status") || "").toLowerCase();
      const matchesStatus = activeStatus === "all" || rowStatus === activeStatus;
      const matchesSearch = !q || row.textContent.toLowerCase().includes(q);

      let matchesDate = true;
      if (dateRange !== "all") {
        const dateStr = row.children[3]?.textContent.trim();
        const rowDate = new Date(dateStr);
        if (!isNaN(rowDate.getTime())) {
          const diffDays = (now - rowDate) / (1000 * 60 * 60 * 24);
          if (dateRange === "week") matchesDate = diffDays <= 7;
          else if (dateRange === "month") matchesDate = diffDays <= 30;
        }
      }

      if (matchesStatus && matchesSearch && matchesDate) {
        matchedRows.push(row);
      }
      row.style.display = "none";
    });

    const total = matchedRows.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;

    const startIdx = (currentPage - 1) * pageSize;
    const pageRows = matchedRows.slice(startIdx, startIdx + pageSize);
    pageRows.forEach(function (row) {
      row.style.display = "";
    });

    const infoEl = document.getElementById("papersPaginationInfo");
    if (infoEl) {
      infoEl.textContent =
        total === 0
          ? "Showing 0 of 0 papers"
          : "Showing " + (startIdx + 1) + "-" + (startIdx + pageRows.length) + " of " + total + " papers";
    }
    renderPaperPagination(totalPages);
    updateEmptyState(total);
  }

  function renderPaperPagination(totalPages) {
    const btnsEl = document.getElementById("papersPaginationBtns");
    if (!btnsEl) return;
    let html =
      '<button class="page-btn" ' +
      (currentPage <= 1 ? "disabled" : 'onclick="goPaperPage(' + (currentPage - 1) + ')"') +
      ' aria-label="Previous page"><i class="fa-solid fa-chevron-left"></i></button>';
    for (let p = 1; p <= totalPages; p++) {
      html +=
        '<button class="page-btn ' +
        (p === currentPage ? "active" : "") +
        '" onclick="goPaperPage(' + p + ')">' + p + "</button>";
    }
    html +=
      '<button class="page-btn" ' +
      (currentPage >= totalPages ? "disabled" : 'onclick="goPaperPage(' + (currentPage + 1) + ')"') +
      ' aria-label="Next page"><i class="fa-solid fa-chevron-right"></i></button>';
    btnsEl.innerHTML = html;
  }

  window.goPaperPage = function (page) {
    currentPage = page;
    applyFilters();
  };

  function updateEmptyState(count) {
    let emptyRow = document.getElementById("papersEmptyRow");
    if (count === 0 && tableBody && papersList.length > 0) {
      if (!emptyRow) {
        emptyRow = document.createElement("tr");
        emptyRow.id = "papersEmptyRow";
        emptyRow.innerHTML =
          '<td colspan="7"><div class="empty-state" style="padding: var(--space-xl)"><i class="fa-solid fa-file-circle-xmark"></i><h4>No matching papers found</h4><p>Try switching status tabs or clearing your search query.</p></div></td>';
        tableBody.appendChild(emptyRow);
      }
      emptyRow.style.display = "";
    } else if (emptyRow) {
      emptyRow.style.display = "none";
    }
  }

  document.querySelectorAll(".status-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      document.querySelectorAll(".status-tab").forEach(function (t) {
        t.classList.remove("active");
      });
      this.classList.add("active");
      activeStatus = this.getAttribute("data-status") || "all";
      currentPage = 1;
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      currentPage = 1;
      applyFilters();
    });
  }
  if (dateFilter) {
    dateFilter.addEventListener("change", function () {
      currentPage = 1;
      applyFilters();
    });
  }

  /* ── Bulk Selection ── */
  function getSelectedPaperIds() {
    return Array.from(document.querySelectorAll(".paper-select-cb:checked")).map(
      function (cb) {
        return cb.value;
      }
    );
  }

  function updateBulkBar() {
    const selected = getSelectedPaperIds();
    const bar = document.getElementById("bulkActionsBar");
    const txt = document.getElementById("bulkSelectedText");
    if (bar) bar.classList.toggle("active", selected.length > 0);
    if (txt) {
      txt.textContent =
        selected.length + (selected.length === 1 ? " paper selected" : " papers selected");
    }
  }

  if (selectAllCb) {
    selectAllCb.addEventListener("change", function () {
      const checked = this.checked;
      document.querySelectorAll(".paper-select-cb").forEach(function (cb) {
        const row = cb.closest(".paper-row");
        if (row && row.style.display !== "none") cb.checked = checked;
      });
      updateBulkBar();
    });
  }

  /* ── Preview Paper Modal ── */
  window.previewPaper = function (paperId) {
    const data = papersMap[paperId];
    if (!data) return;
    window.__activePaperId = paperId;

    const trackEl = document.getElementById("previewPaperTrack");
    const statusEl = document.getElementById("previewPaperStatus");
    const metaEl = document.getElementById("previewPaperMeta");
    const fileEl = document.getElementById("previewFileName");
    const titleEl = document.getElementById("previewPaperTitle");
    const authorsEl = document.getElementById("previewPaperAuthors");
    const absEl = document.getElementById("previewPaperAbstract");
    const kwEl = document.getElementById("previewPaperKeywords");
    const excEl = document.getElementById("previewPaperExcerpt");

    if (trackEl) trackEl.textContent = data.track;
    if (statusEl) {
      statusEl.textContent = data.status.charAt(0).toUpperCase() + data.status.slice(1);
      statusEl.className = "badge " + (statusClassMap[data.status] || "badge-warning");
    }
    if (metaEl) metaEl.textContent = "ID: " + data.code + " · " + data.pages + " pages · " + data.size + " PDF";
    if (fileEl) fileEl.textContent = data.code + "_manuscript.pdf";
    if (titleEl) titleEl.textContent = data.title;
    if (authorsEl) {
      authorsEl.textContent = data.authors
        .map(function (a) {
          return a.name + " (" + a.affiliation + ")";
        })
        .join(", ");
    }
    if (absEl) absEl.textContent = data.abstract;
    if (kwEl) kwEl.textContent = data.keywords;
    if (excEl) excEl.textContent = data.excerpt;

    openModal("previewPaperModal");
  };

  /* ── Generate & Download Valid PDF File ── */
  function buildSimplePdfBlob(paper) {
    const safe = function (s) {
      return String(s).replace(/[()\\]/g, "").replace(/[^\x20-\x7E]/g, " ");
    };
    const authorsStr = paper.authors
      .map(function (a) {
        return a.name + " (" + a.affiliation + ")";
      })
      .join(", ");
    const lines = [
      "ConferenceAdmin - ICAT 2026 Manuscript",
      "Paper ID: " + paper.code + " | Track: " + paper.track,
      "Title: " + paper.title,
      "Authors: " + authorsStr,
      "------------------------------------------------------------",
      "Abstract: " + paper.abstract.slice(0, 95),
      paper.abstract.slice(95, 190),
      paper.abstract.slice(190, 285),
      "Keywords: " + paper.keywords,
    ];
    let textStream = "BT\n/F1 11 Tf\n50 750 Td\n16 TL\n";
    lines.forEach(function (line, idx) {
      if (line) {
        textStream += (idx === 0 ? "" : "T* ") + "(" + safe(line) + ") Tj\n";
      }
    });
    textStream += "ET";

    const objs = [
      "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
      "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
      "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
      "4 0 obj << /Length " + textStream.length + " >> stream\n" + textStream + "\nendstream endobj\n",
      "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
    ];
    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    objs.forEach(function (o) {
      offsets.push(pdf.length);
      pdf += o;
    });
    const xrefPos = pdf.length;
    pdf += "xref\n0 " + (objs.length + 1) + "\n0000000000 65535 f \n";
    for (let i = 1; i < offsets.length; i++) {
      pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
    }
    pdf += "trailer << /Size " + (objs.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF";
    return new Blob([pdf], { type: "application/pdf" });
  }

  window.downloadPaper = function (paperId) {
    const paper = papersMap[paperId];
    if (!paper) return;
    const blob = buildSimplePdfBlob(paper);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = paper.code + "_manuscript.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    if (window.showToast) {
      showToast("Downloading " + paper.code + "_manuscript.pdf", "success");
    }
  };

  window.downloadActivePaper = function () {
    if (window.__activePaperId) downloadPaper(window.__activePaperId);
  };

  window.downloadSelectedPapers = function () {
    const ids = getSelectedPaperIds();
    if (!ids.length) {
      if (window.showToast) showToast("Select at least one paper first.", "warning");
      return;
    }
    ids.forEach(function (id, index) {
      setTimeout(function () {
        downloadPaper(id);
      }, index * 250);
    });
  };

  /* ── Review & Comments Modal ── */
  function renderComments(paperId) {
    const paper = papersMap[paperId];
    const list = document.getElementById("reviewCommentsList");
    if (!paper || !list) return;

    if (!paper.comments.length) {
      list.innerHTML =
        '<p class="text-sm text-muted" style="padding: var(--space-sm) 0">No reviewer comments added yet. Add the first evaluation below.</p>';
      return;
    }

    list.innerHTML = paper.comments
      .map(function (c) {
        const isConf = c.visibility === "confidential";
        return (
          '<div class="review-comment-item ' + (isConf ? "confidential" : "") + '">' +
          '<div class="review-comment-header">' +
          '<span class="review-comment-author">' + window.escHtml(c.reviewer) + "</span>" +
          '<div style="display:flex;gap:6px;align-items:center">' +
          '<span class="badge badge-primary">' + c.score + " / 5</span>" +
          '<span class="badge ' + (isConf ? "badge-warning" : "badge-success") + '">' +
          (isConf ? "Confidential" : "Shared with Authors") +
          "</span></div></div>" +
          '<p class="review-comment-text">' + window.escHtml(c.text) + "</p>" +
          "</div>"
        );
      })
      .join("");
  }

  window.openCommentsModal = function (paperId) {
    const paper = papersMap[paperId];
    if (!paper) return;
    window.__activePaperId = paperId;
    const titleEl = document.getElementById("commentsPaperTitle");
    if (titleEl) titleEl.textContent = paper.code + " — " + paper.title;
    renderComments(paperId);
    openModal("commentsPaperModal");
  };

  const addCommentForm = document.getElementById("addCommentForm");
  if (addCommentForm) {
    addCommentForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const paper = papersMap[window.__activePaperId];
      if (!paper) return;
      const text = document.getElementById("commentText")?.value.trim();
      const score = parseInt(document.getElementById("commentScore")?.value || "4", 10);
      const visibility = document.getElementById("commentVisibility")?.value || "shared";
      if (!text) return;

      paper.comments.push({
        reviewer: "Program Chair (Admin)",
        score: score,
        visibility: visibility,
        date: "Apr 25, 2026",
        text: text,
      });

      document.getElementById("commentText").value = "";
      renderComments(window.__activePaperId);
      if (window.showToast) showToast("Review comment added.", "success");
    });
  }

  /* ── Notify Multiple Authors Modal ── */
  let notifyTargetIds = [];

  function populateNotifyTemplate(paperIds, templateType) {
    const subjectEl = document.getElementById("notifySubject");
    const msgEl = document.getElementById("notifyMessage");
    if (!subjectEl || !msgEl) return;

    const firstPaper = papersMap[paperIds[0]];
    const isBulk = paperIds.length > 1;
    const labelMap = {
      accepted: "Paper Accepted",
      revision: "Revision Requested",
      rejected: "Paper Decision Notification",
      custom: "Reviewer Feedback",
    };

    subjectEl.value = isBulk
      ? "[ICAT 2026] " + labelMap[templateType] + " (" + paperIds.length + " Submissions)"
      : "[ICAT 2026] " + labelMap[templateType] + " — " + firstPaper.code;

    const sharedComments = !isBulk
      ? firstPaper.comments
          .filter(function (c) {
            return c.visibility === "shared";
          })
          .map(function (c, i) {
            return "Reviewer " + (i + 1) + " (Score " + c.score + "/5): " + c.text;
          })
          .join("\n")
      : "Individual reviewer comments are attached for each selected submission.";

    const bodyIntro = {
      accepted:
        "Dear Authors,\n\nCongratulations! Your submission has been ACCEPTED for presentation at ICAT 2026.",
      revision:
        "Dear Authors,\n\nYour submission requires MINOR/MAJOR REVISIONS before final acceptance at ICAT 2026.",
      rejected:
        "Dear Authors,\n\nThank you for submitting to ICAT 2026. Unfortunately, your paper was not selected for this year's program.",
      custom:
        "Dear Authors,\n\nPlease find the latest program committee feedback regarding your submission to ICAT 2026.",
    };

    msgEl.value =
      bodyIntro[templateType] +
      (isBulk ? "" : "\n\nPaper: " + firstPaper.code + " — " + firstPaper.title) +
      "\n\n--- Reviewer Comments ---\n" +
      (sharedComments || "No external reviewer comments attached yet.") +
      "\n\nBest regards,\nICAT 2026 Program Committee";
  }

  window.openNotifyModal = function (paperId) {
    notifyTargetIds = [paperId];
    renderNotifyModal();
  };

  window.openBulkNotifyModal = function () {
    const selected = getSelectedPaperIds();
    if (!selected.length) {
      if (window.showToast) {
        showToast("Select one or more papers using the checkboxes to notify authors.", "info");
      }
      return;
    }
    notifyTargetIds = selected;
    renderNotifyModal();
  };

  function renderNotifyModal() {
    const list = document.getElementById("authorRecipientsList");
    const templateEl = document.getElementById("notifyTemplate");
    if (!list || !notifyTargetIds.length) return;

    const recipientsHtml = [];
    notifyTargetIds.forEach(function (id) {
      const p = papersMap[id];
      if (!p) return;
      p.authors.forEach(function (a) {
        recipientsHtml.push(
          '<label class="author-recipient-item">' +
            '<span style="display:flex;align-items:center;gap:8px">' +
            '<input type="checkbox" class="notify-author-cb" value="' + window.escHtml(a.email) + '" checked />' +
            "<span><strong>" + window.escHtml(a.name) + "</strong> &lt;" + window.escHtml(a.email) + "&gt;</span>" +
            "</span>" +
            '<span class="badge ' + (a.corresponding ? "badge-primary" : "badge-muted") + '">' +
            (a.corresponding ? "Corresponding" : p.code) +
            "</span></label>"
        );
      });
    });

    list.innerHTML = recipientsHtml.join("");

    const firstPaper = papersMap[notifyTargetIds[0]];
    const rowStatus = firstPaper?.status || "accepted";
    if (templateEl) {
      templateEl.value =
        rowStatus === "rejected" || rowStatus === "revision" || rowStatus === "accepted"
          ? rowStatus
          : "custom";
      populateNotifyTemplate(notifyTargetIds, templateEl.value);
    }

    openModal("notifyAuthorsModal");
  }

  const notifyTemplateEl = document.getElementById("notifyTemplate");
  if (notifyTemplateEl) {
    notifyTemplateEl.addEventListener("change", function () {
      if (notifyTargetIds.length) {
        populateNotifyTemplate(notifyTargetIds, this.value);
      }
    });
  }

  /* ── Add Additional Email Recipient ── */
  const extraEmailInput = document.getElementById("extraRecipientEmail");
  const addExtraEmailBtn = document.getElementById("addExtraRecipientBtn");

  function addExtraRecipient() {
    if (!extraEmailInput) return;
    const email = extraEmailInput.value.trim();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      if (window.showToast) {
        showToast("Please enter a valid email address.", "warning");
      }
      extraEmailInput.focus();
      return;
    }

    const list = document.getElementById("authorRecipientsList");
    if (!list) return;

    const existing = Array.from(list.querySelectorAll(".notify-author-cb")).some(
      function (cb) {
        return cb.value.toLowerCase() === email.toLowerCase();
      }
    );
    if (existing) {
      if (window.showToast) showToast("This email is already in the list.", "info");
      return;
    }

    const label = document.createElement("label");
    label.className = "author-recipient-item";
    label.innerHTML =
      '<span style="display:flex;align-items:center;gap:8px">' +
      '<input type="checkbox" class="notify-author-cb" value="' + window.escHtml(email) + '" checked />' +
      "<span><strong>Additional Recipient</strong> &lt;" + window.escHtml(email) + "&gt;</span>" +
      "</span>" +
      '<span class="badge badge-accent">Custom</span>';

    list.appendChild(label);
    extraEmailInput.value = "";
    if (window.showToast) showToast("Recipient email added.", "success");
  }

  if (addExtraEmailBtn) {
    addExtraEmailBtn.addEventListener("click", addExtraRecipient);
  }
  if (extraEmailInput) {
    extraEmailInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        addExtraRecipient();
      }
    });
  }

  const notifyForm = document.getElementById("notifyAuthorsForm");
  if (notifyForm) {
    notifyForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const checkedEmails = document.querySelectorAll(".notify-author-cb:checked");
      if (!checkedEmails.length) {
        if (window.showToast) showToast("Select at least one author recipient.", "warning");
        return;
      }
      closeModal("notifyAuthorsModal");
      if (window.showToast) {
        showToast(
          "Notification and feedback sent to " +
            checkedEmails.length +
            (checkedEmails.length === 1 ? " author." : " authors."),
          "success"
        );
      }
    });
  }

  /* ── Accept / Revision / Reject ── */
  window.acceptPaper = function (paperId) {
    updatePaperStatus(paperId, "accepted");
    if (window.showToast) showToast("Paper accepted.", "success");
  };

  window.requestRevision = function (paperId) {
    updatePaperStatus(paperId, "revision");
    if (window.showToast) showToast("Paper marked as revision needed.", "info");
  };

  window.rejectPaper = function (paperId) {
    updatePaperStatus(paperId, "rejected");
    if (window.showToast) showToast("Paper rejected.", "warning");
  };

  function updatePaperStatus(paperId, newStatus) {
    const paper = papersMap[paperId];
    if (!paper) return;
    paper.status = newStatus;
    renderPapers();
  }

  loadPapers();
})();
