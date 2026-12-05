// ============================================================
// AI Text Detector — Content Script (v2)
// Draggable panel, page scanning, text selection, premium UI
// ============================================================

(function () {
  "use strict";

  if (document.getElementById("ai-detector-root")) return;

  // ── Icons ──
  const ICONS = {
    shield: `<svg viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>`,
    scan: `<svg viewBox="0 0 24 24"><path d="M3 5v4h2V5h4V3H5C3.9 3 3 3.9 3 5zm2 10H3v4c0 1.1.9 2 2 2h4v-2H5v-4zm14 4h-4v2h4c1.1 0 2-.9 2-2v-4h-2v4zm0-16h-4v2h4v4h2V5c0-1.1-.9-2-2-2zM12 6c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z"/></svg>`,
    cursor: `<svg viewBox="0 0 24 24"><path d="M13.64 21.97C13.14 22.21 12.54 22 12.31 21.5L10.13 16.76l-4.76 4.76c-.2.2-.51.2-.71 0l-1.41-1.41c-.2-.2-.2-.51 0-.71l4.76-4.76L3.5 12.31c-.5-.23-.71-.83-.47-1.33.1-.21.28-.39.47-.47l17-7c.42-.18.9.02 1.08.44.07.17.07.35 0 .52l-7 17c-.1.24-.28.42-.47.5z"/></svg>`,
    ai: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" style="vertical-align:-0.15em; margin-right:4px;"><path d="M12,2a2,2 0 0,1 2,2c0,0.74 -0.4,1.39 -1,1.73V7h1a3,3 0 0,1 3,3v2h2a1,1 0 0,1 1,1v4a1,1 0 0,1 -1,1h-2v2a3,3 0 0,1 -3,3H8a3,3 0 0,1 -3,-3v-2H3a1,1 0 0,1 -1,-1v-4a1,1 0 0,1 1,-1h2v-2a3,3 0 0,1 3,-3h1V5.73C7.4,5.39 7,4.74 7,4a2,2 0 0,1 2,-2h3M15,13.5a1.5,1.5 0 0,0 -1.5,1.5a1.5,1.5 0 0,0 1.5,1.5a1.5,1.5 0 0,0 1.5,-1.5a1.5,1.5 0 0,0 -1.5,-1.5M9,13.5a1.5,1.5 0 0,0 -1.5,1.5a1.5,1.5 0 0,0 1.5,1.5a1.5,1.5 0 0,0 1.5,-1.5a1.5,1.5 0 0,0 -1.5,-1.5Z"/></svg>`,
    human: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" style="vertical-align:-0.15em; margin-right:4px;"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`,
    warning: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" style="vertical-align:-0.15em; margin-right:4px;"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>`,
    mixed: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" style="vertical-align:-0.15em; margin-right:4px;"><path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/></svg>`,
    chart: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" style="vertical-align:-0.15em; margin-right:4px;"><path d="M3 3v18h18v-2H5V3H3zm4 14h3v-6H7v6zm5 0h3V7h-3v10zm5 0h3v-4h-3v4z"/></svg>`
  };

  // ── Root ──
  const root = document.createElement("div");
  root.id = "ai-detector-root";
  document.body.appendChild(root);

  // ── Toggle FAB (bottom-right) ──
  const toggleBtn = document.createElement("button");
  toggleBtn.id = "ai-detector-toggle";
  toggleBtn.innerHTML = `${ICONS.shield}<span class="toggle-badge" style="display:none"></span>`;
  toggleBtn.title = "AI Text Detector";
  root.appendChild(toggleBtn);

  // ── Toast ──
  const toast = document.createElement("div");
  toast.id = "ai-detector-toast";
  toast.innerHTML = `
    <div class="toast-icon" style="background:rgba(124,58,237,0.15)">${ICONS.shield}</div>
    <div class="toast-content">
      <div class="toast-title">AI Detector Active</div>
      <div class="toast-subtitle">Click shield to scan</div>
    </div>`;
  root.appendChild(toast);

  // ── Selection Floating Button ──
  const selBtn = document.createElement("button");
  selBtn.id = "ai-detector-sel-btn";
  selBtn.innerHTML = `${ICONS.scan} Check AI`;
  root.appendChild(selBtn);

  // ── Side Panel ──
  const panel = document.createElement("div");
  panel.id = "ai-detector-panel";
  panel.innerHTML = `
    <div class="ai-panel-header" id="ai-panel-drag-handle">
      <div class="header-left">
        <div class="drag-dots"><span></span><span></span><span></span></div>
        <div class="header-icon">${ICONS.shield}</div>
        <div class="header-brand-text">
          <div class="header-title">AI Text Detector</div>
          <div class="header-subtitle">ELECTRA-POWERED ANALYSIS</div>
        </div>
      </div>
      <button class="close-btn" id="ai-panel-close">✕</button>
    </div>
    <div class="ai-panel-body">
      <div class="ai-action-group">
        <button class="ai-btn primary" id="ai-scan-page">
          <span>${ICONS.scan}</span><span>Scan Page</span>
        </button>
      </div>
      <div class="ai-pdf-note">
        <svg viewBox="0 0 24 24" fill="currentColor" width="12" height="12" style="flex-shrink:0;color:#a78bfa;">
          <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"/>
        </svg>
        <span>To analyze a PDF, click the extension icon in the toolbar → Upload PDF tab</span>
      </div>

      <div class="ai-selection-info" id="ai-selection-info">
        <strong>📌 Selected:</strong> <span id="ai-selection-preview"></span>
      </div>

      <div class="ai-result-card" id="ai-result-card">
        <div class="ai-result-label">Detection Result</div>
        <div class="ai-result-main">
          <div class="ai-gauge-container">
            <div class="ai-gauge-ring">
              <svg viewBox="0 0 130 130">
                <circle class="gauge-bg" cx="65" cy="65" r="60"/>
                <circle class="gauge-fill" id="ai-gauge-fill" cx="65" cy="65" r="60"/>
              </svg>
              <div class="ai-gauge-value">
                <span class="percentage" id="ai-percentage">—</span>
                <span class="unit">%</span>
              </div>
            </div>
          </div>
          <div class="ai-result-info">
            <div class="ai-gauge-label" id="ai-gauge-label">Ready to scan</div>
            <div class="ai-segment-info" id="ai-segment-info"></div>
          </div>
        </div>

        <div class="ai-status" id="ai-status"></div>

        <div class="ai-breakdown" id="ai-breakdown" style="display:none">
          <div class="ai-bar-group">
            <div class="ai-bar-item">
              <span class="bar-icon">${ICONS.ai}</span>
              <span class="bar-label">AI-Generated</span>
              <div class="ai-bar-track"><div class="ai-bar-fill ai-fill" id="ai-bar-ai"></div></div>
              <span class="bar-value" id="ai-bar-ai-val">0%</span>
            </div>
            <div class="ai-bar-item">
              <span class="bar-icon">${ICONS.human}</span>
              <span class="bar-label">Human-Written</span>
              <div class="ai-bar-track"><div class="ai-bar-fill human-fill" id="ai-bar-human"></div></div>
              <span class="bar-value" id="ai-bar-human-val">0%</span>
            </div>
          </div>
        </div>
      </div>
      
      <button class="ai-report-btn" id="ai-generate-report" style="display:none">
        <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
        <span>Generate Report</span>
      </button>

      <div class="ai-panel-footer">
        <span>Powered by ELECTRA Model</span>
        <span class="footer-dot">•</span>
        <span>v1.0.0</span>
      </div>
    </div>`;
  root.appendChild(panel);

  // ── State ──
  let isPanelOpen = false;

  // ── DOM Refs ──
  const $ = (sel) => panel.querySelector(sel);
  const els = {
    closeBtn: $("#ai-panel-close"),
    scanBtn: $("#ai-scan-page"),
    percentage: $("#ai-percentage"),
    gaugeFill: $("#ai-gauge-fill"),
    gaugeLabel: $("#ai-gauge-label"),
    status: $("#ai-status"),
    breakdown: $("#ai-breakdown"),
    barAi: $("#ai-bar-ai"),
    barHuman: $("#ai-bar-human"),
    barAiVal: $("#ai-bar-ai-val"),
    barHumanVal: $("#ai-bar-human-val"),
    selectionInfo: $("#ai-selection-info"),
    selectionPreview: $("#ai-selection-preview"),
    segmentInfo: $("#ai-segment-info"),
    resultCard: $("#ai-result-card"),
    reportBtn: $("#ai-generate-report"),
    dragHandle: panel.querySelector("#ai-panel-drag-handle")
  };

  let lastReportData = null;

  // ════════════════════════════════════════════
  //  DRAG LOGIC — panel is fully draggable
  // ════════════════════════════════════════════
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  els.dragHandle.addEventListener("mousedown", (e) => {
    if (e.target.closest(".close-btn")) return;
    isDragging = true;
    const rect = panel.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;
    panel.style.transition = "none";
    document.body.style.userSelect = "none";
    e.preventDefault();
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    let newX = e.clientX - dragOffsetX;
    let newY = e.clientY - dragOffsetY;

    // Clamp inside viewport
    const w = panel.offsetWidth;
    const h = panel.offsetHeight;
    newX = Math.max(0, Math.min(newX, window.innerWidth - w));
    newY = Math.max(0, Math.min(newY, window.innerHeight - h));

    panel.style.left = newX + "px";
    panel.style.top = newY + "px";
    panel.style.right = "auto";
  });

  document.addEventListener("mouseup", () => {
    if (isDragging) {
      isDragging = false;
      panel.style.transition = "";
      document.body.style.userSelect = "";
    }
  });

  // ── Panel Toggle ──
  function openPanel() {
    isPanelOpen = true;
    panel.classList.add("open");
    toggleBtn.style.display = "none";
  }

  function closePanel() {
    isPanelOpen = false;
    panel.classList.remove("open");
    toggleBtn.style.display = "flex";
    // Reset position for next open
    panel.style.left = "";
    panel.style.right = "20px";
    panel.style.top = "85px";
  }

  toggleBtn.addEventListener("click", openPanel);
  els.closeBtn.addEventListener("click", closePanel);

  // ── Gauge Circumference for r=60 ──
  const CIRCUMFERENCE = 2 * Math.PI * 60; // ~377

  function updateGauge(prob) {
    const pct = Math.round(prob * 100) / 100;
    const offset = CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE;

    let color;
    if (pct > 75) color = "#ef4444";
    else if (pct > 50) color = "#f59e0b";
    else if (pct > 30) color = "#eab308";
    else color = "#22c55e";

    els.gaugeFill.style.strokeDashoffset = offset;
    els.gaugeFill.style.stroke = color;
    els.percentage.textContent = pct.toFixed(1);
    els.percentage.style.color = color;

    els.breakdown.style.display = "block";
    els.barAi.style.width = pct + "%";
    els.barHuman.style.width = (100 - pct) + "%";
    els.barAiVal.textContent = pct.toFixed(1) + "%";
    els.barAiVal.style.color = color;
    els.barHumanVal.textContent = (100 - pct).toFixed(1) + "%";
    els.barHumanVal.style.color = "#22c55e";

    let label;
    if (pct > 75) label = ICONS.ai + " Likely AI-Generated";
    else if (pct > 50) label = ICONS.warning + " Possibly AI-Generated";
    else if (pct > 30) label = ICONS.mixed + " Mixed / Uncertain";
    else label = ICONS.human + " Likely Human-Written";
    els.gaugeLabel.innerHTML = label;
    els.gaugeLabel.style.color = color;

    els.resultCard.classList.add("has-result");

    const badge = toggleBtn.querySelector(".toggle-badge");
    badge.style.display = "block";
    badge.style.background = color;
  }

  function resetGauge() {
    els.gaugeFill.style.strokeDashoffset = CIRCUMFERENCE;
    els.gaugeFill.style.stroke = "rgba(255,255,255,0.06)";
    els.percentage.textContent = "—";
    els.percentage.style.color = "#64748b";
    els.gaugeLabel.textContent = "Ready to scan";
    els.gaugeLabel.style.color = "#64748b";
    els.breakdown.style.display = "none";
    els.segmentInfo.textContent = "";
    els.resultCard.classList.remove("has-result");
    els.reportBtn.style.display = "none";
    toggleBtn.querySelector(".toggle-badge").style.display = "none";
  }

  function setStatus(text, isScanning) {
    els.status.textContent = text;
    els.status.className = "ai-status" + (isScanning ? " scanning" : "");
  }

  function setLoading(loading) {
    els.scanBtn.disabled = loading;
    if (loading) {
      els.scanBtn.innerHTML = `<span class="ai-spinner"></span><span>Scanning…</span>`;
    } else {
      els.scanBtn.innerHTML = `<span>${ICONS.scan}</span><span>Scan Page</span>`;
    }
  }

  // ── Text Extraction ──
  function extractPageText() {
    const selectors = "h1, h2, h3, h4, h5, h6, p, li, td, th, blockquote, pre";
    const elements = document.querySelectorAll(selectors);
    const ignored = "script, style, noscript, nav, footer, header, aside, button, input, textarea, select, [aria-hidden='true']";
    const seen = new Set();
    const texts = [];

    for (const element of elements) {
      if (element.closest("#ai-detector-root, " + ignored)) continue;

      const style = window.getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") continue;
      if (element.getClientRects().length === 0) continue;

      const text = (element.innerText || element.textContent || "")
        .replace(/\s+/g, " ")
        .trim();

      if (text.length >= 25 && !seen.has(text)) {
        seen.add(text);
        texts.push(text);
      }
    }

    const combinedText = texts.join("\n\n");
    if (combinedText.length >= 150) return combinedText;

    const mainContent = document.querySelector("main, article, [role='main']") || document.body;
    if (mainContent && !mainContent.closest("#ai-detector-root")) {
      const fallback = (mainContent.innerText || "").replace(/\s+/g, " ").trim();
      if (fallback.length > combinedText.length) return fallback;
    }

    return combinedText;
  }

  // ── Analysis ──
  async function analyzeText(text, source) {
    if (!text || text.trim().length < 150) {
      setStatus("Text too short (Need 150+ chars for accuracy)", false);
      return;
    }

    setLoading(true);
    resetGauge();
    setStatus("Analyzing " + source + "…", true);

    try {
      const response = await chrome.runtime.sendMessage({
        type: "ANALYZE_FULL",
        text: text
      });

      if (!response || response.error) {
        setStatus("Error: " + ((response && response.label) || "Analysis failed. Please try again."), false);
        return;
      }

      updateGauge(response.probability);
      els.segmentInfo.textContent = "📝 Analyzed " + response.segments + " part" + (response.segments !== 1 ? "s" : "");
      const resultStatus = response.partial
        ? "Partial result: " + response.failedSegments + " part(s) could not be analyzed."
        : "";

      lastReportData = {
        probability: response.probability,
        segments: response.segments,
        source: source === "full page" ? "Full Webpage" : "Selected Text on Webpage",
        analyzedText: text,
        sentenceDetails: response.sentenceDetails || [],
        segmentDetails: response.segmentDetails || [],
        pageUrl: window.location.href,
        timestamp: Date.now()
      };
      els.reportBtn.style.display = "flex";

      setStatus(resultStatus, false);
      showToast(response.probability, source);
    } catch (err) {
      setStatus("Error: " + err.message, false);
    } finally {
      setLoading(false);
    }
  }

  // ── Scan Page ──
  els.scanBtn.addEventListener("click", () => {
    analyzeText(extractPageText(), "full page");
  });

  els.reportBtn.addEventListener("click", () => {
    if (lastReportData && typeof downloadAndOpenReport === "function") {
      downloadAndOpenReport(lastReportData);
    }
  });

  // (Pick Element feature removed — PDF upload available via popup)

  // ── Text Selection Handler ──
  let selTimeout = null;

  function hideSelectionButton() {
    selBtn.style.display = "none";
  }

  function positionSelectionButton(rect) {
    selBtn.style.display = "flex";

    const buttonWidth = selBtn.offsetWidth || 110;
    const buttonHeight = selBtn.offsetHeight || 34;
    const margin = 8;
    const left = Math.max(margin, Math.min(rect.left, window.innerWidth - buttonWidth - margin));
    let top = rect.bottom + margin;

    if (top + buttonHeight > window.innerHeight - margin) {
      top = rect.top - buttonHeight - margin;
    }

    top = Math.max(margin, Math.min(top, window.innerHeight - buttonHeight - margin));
    selBtn.style.left = left + "px";
    selBtn.style.top = top + "px";
  }

  document.addEventListener("mouseup", event => {
    if (event.target instanceof Element && event.target.closest("#ai-detector-root")) return;

    clearTimeout(selTimeout);
    selTimeout = setTimeout(() => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        hideSelectionButton();
        return;
      }

      const text = (selection.toString() || "").trim();
      if (text.length < 150) {
        hideSelectionButton();
        return;
      }

      const rect = selection.getRangeAt(0).getBoundingClientRect();
      if (!rect || (!rect.width && !rect.height)) {
        hideSelectionButton();
        return;
      }

      positionSelectionButton(rect);
      selBtn.onclick = event => {
        event.stopPropagation();
        hideSelectionButton();
        openPanel();
        els.selectionInfo.classList.add("visible");
        els.selectionPreview.textContent = text.substring(0, 120) + (text.length > 120 ? "…" : "");
        analyzeText(text, "selected text");
      };
    }, 180);
  });

  document.addEventListener("mousedown", event => {
    if (event.target !== selBtn && !selBtn.contains(event.target)) {
      hideSelectionButton();
    }
  });

  window.addEventListener("scroll", hideSelectionButton, true);
  window.addEventListener("resize", hideSelectionButton);

  // ── Toast ──
  let toastTimer = null;
  function showToast(probability, source) {
    clearTimeout(toastTimer);
    const p = probability.toFixed(1);
    let icon, title, bg;
    if (probability > 75) { icon = ICONS.ai; title = p + "% AI-Generated"; bg = "rgba(239,68,68,0.12)"; }
    else if (probability > 50) { icon = ICONS.warning; title = p + "% Possibly AI"; bg = "rgba(245,158,11,0.12)"; }
    else if (probability > 30) { icon = ICONS.mixed; title = p + "% Uncertain"; bg = "rgba(234,179,8,0.12)"; }
    else { icon = ICONS.human; title = p + "% Human"; bg = "rgba(34,197,94,0.12)"; }

    toast.querySelector(".toast-icon").innerHTML = icon;
    toast.querySelector(".toast-icon").style.background = bg;
    toast.querySelector(".toast-title").textContent = title;
    toast.querySelector(".toast-subtitle").textContent = source;
    toast.classList.add("visible");
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 4500);
  }

  // ── Messages from background (context menu) ──
  chrome.runtime.onMessage.addListener(msg => {
    if (msg.type === "ANALYSIS_PROGRESS") {
      if (isPanelOpen) {
        setStatus("Analyzing " + msg.completed + " of " + msg.total + " parts…", true);
      }
      return;
    }

    if (msg.type === "ANALYZE_SELECTION") {
      openPanel();
      els.selectionInfo.classList.add("visible");
      els.selectionPreview.textContent = msg.text.substring(0, 120) + (msg.text.length > 120 ? "…" : "");
      analyzeText(msg.text, "selected text");
    }
  });

  // ── Initial toast ──
  setTimeout(() => {
    if ((document.body.innerText || "").trim().length > 200) {
      toast.querySelector(".toast-icon").innerHTML = ICONS.shield;
      toast.querySelector(".toast-icon").style.background = "rgba(124,58,237,0.12)";
      toast.querySelector(".toast-title").textContent = "AI Detector Active";
      toast.querySelector(".toast-subtitle").textContent = "Click the shield to scan";
      toast.classList.add("visible");
      setTimeout(() => toast.classList.remove("visible"), 3000);
    }
  }, 1800);

})();
