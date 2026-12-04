(function () {
  'use strict';

  const MAX_PHOTO_FILES = 50;
  const MAX_PDF_FILES = 100;
  const MAX_BATCH_BYTES = 600 * 1024 * 1024;
  const MAX_CANVAS_PIXELS = 10000000;
  const IMAGE_EXTS = new Set([
    'png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'svg', 'avif', 'jfif', 'tiff', 'tif', 'ico', 'heic', 'heif'
  ]);
  const IGNORED_SYSTEM_NAMES = new Set(['.ds_store', 'thumbs.db', 'desktop.ini', '.localized']);
  const TOOL_PAGES = {
    'photo-to-pdf': './photo-to-pdf.html',
    'merge-pdf': './merge-pdf.html',
    'compress-pdf': './compress-pdf.html',
    'split-pdf': './split-pdf.html',
    'photo-resizer': './photo-resizer.html',
    'manual': './manual.html'
  };

  const state = {
    lang: localStorage.getItem('pixnaga_lang') || 'en',
    pageType: 'home',
    activeTool: 'photo-to-pdf',
    queue: [],
    isBusy: false,
    cancelRequested: false,
    results: null,
    compressPct: 50,
    resizerPct: 50,
    resizerRealEstimate: null,
    splitPagesPerFile: 2,
    openLegalType: null
  };

  const $ = (id) => document.getElementById(id);

  let els = {};

  function cacheElements() {
    els = {
      langButtons: () => document.querySelectorAll('.lang-btn'),
      toolWorkspace: $('toolWorkspace'),
      wsTitle: $('wsTitle'),
      wsDesc: $('wsDesc'),
      capacityPill: $('capacityPill'),
      uploadZone: $('uploadZone'),
      uploadHeading: $('uploadHeading'),
      uploadHint: $('uploadHint'),
      fileInput: $('fileInput'),
      folderInput: $('folderInput'),
      selectFilesBtn: $('selectFilesBtn'),
      uploadFolderBtn: $('uploadFolderBtn'),
      alertContainer: $('alertContainer'),
      progressPanel: $('progressPanel'),
      progressStage: $('progressStage'),
      progressPct: $('progressPct'),
      progressFill: $('progressFill'),
      metricUploadedVal: $('metricUploadedVal'),
      metricElapsedVal: $('metricElapsedVal'),
      metricRemainingVal: $('metricRemainingVal'),
      metricTotalVal: $('metricTotalVal'),
      cancelBtn: $('cancelBtn'),
      queueSection: $('queueSection'),
      queueCountBadge: $('queueCountBadge'),
      queueList: $('queueList'),
      clearQueueBtn: $('clearQueueBtn'),
      runActionBtn: $('runActionBtn'),
      actionProgressFill: $('actionProgressFill'),
      actionProgressPct: $('actionProgressPct'),
      actionProgressStatus: $('actionProgressStatus'),
      resultCard: $('resultCard'),
      resultStats: $('resultStats'),
      resultDownloads: $('resultDownloads'),
      resultItemsList: $('resultItemsList'),
      compressSlider: $('compressSlider'),
      compressPctBadge: $('compressPctBadge'),
      compressLiveOrig: $('compressLiveOrig'),
      compressLiveEst: $('compressLiveEst'),
      compressMode: $('compressMode'),
      splitPagesInput: $('splitPagesInput'),
      splitRemainderMode: $('splitRemainderMode'),
      splitLiveSummary: $('splitLiveSummary'),
      resizerSlider: $('resizerSlider'),
      resizerPctBadge: $('resizerPctBadge'),
      resizerLiveOrig: $('resizerLiveOrig'),
      resizerLiveEst: $('resizerLiveEst'),
      resizerDimPreset: $('resizerDimPreset'),
      resizerCustomDims: $('resizerCustomDims'),
      resizerCustomW: $('resizerCustomW'),
      resizerCustomH: $('resizerCustomH'),
      resizerFormat: $('resizerFormat'),
      resizerBatchNote: $('resizerBatchNote'),
      p2pPageSize: $('p2pPageSize'),
      p2pOrientation: $('p2pOrientation'),
      p2pMargin: $('p2pMargin'),
      p2pQuality: $('p2pQuality'),
      p2pFileName: $('p2pFileName'),
      privacyLinkBtn: $('privacyLinkBtn'),
      termsLinkBtn: $('termsLinkBtn'),
      legalModal: $('legalModal'),
      legalModalBackdrop: $('legalModalBackdrop'),
      legalModalTitle: $('legalModalTitle'),
      legalModalBody: $('legalModalBody'),
      legalModalCloseBtn: $('legalModalCloseBtn'),
      legalModalOkBtn: $('legalModalOkBtn')
    };
  }

  function safeCanvasDims(w, h, maxArea = MAX_CANVAS_PIXELS) {
    if (!w || !h) return { width: 1, height: 1, scale: 1 };
    const area = w * h;
    if (area <= maxArea) return { width: Math.round(w), height: Math.round(h), scale: 1 };
    const scale = Math.sqrt(maxArea / area);
    return {
      width: Math.max(1, Math.round(w * scale)),
      height: Math.max(1, Math.round(h * scale)),
      scale
    };
  }

  function t(key, vars = {}) {
    const dict = (window.PIXNAGA_I18N && window.PIXNAGA_I18N[state.lang]) || (window.PIXNAGA_I18N && window.PIXNAGA_I18N.en) || {};
    let text = dict[key] ?? (window.PIXNAGA_I18N && window.PIXNAGA_I18N.en && window.PIXNAGA_I18N.en[key]) ?? key;
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
    return text;
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDuration(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0s';
    const s = Math.ceil(sec);
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}m ${r}s`;
  }

  function yieldFrame() {
    return new Promise((resolve) => setTimeout(resolve, 0));
  }

  function getExt(name) {
    const idx = name.lastIndexOf('.');
    return idx >= 0 ? name.slice(idx + 1).toLowerCase() : '';
  }

  function baseName(name) {
    const idx = name.lastIndexOf('.');
    return idx > 0 ? name.slice(0, idx) : name;
  }

  function isIgnoredSystemFile(file) {
    const low = (file.name || '').toLowerCase();
    const rel = (file.webkitRelativePath || '').toLowerCase();
    return IGNORED_SYSTEM_NAMES.has(low) || low.startsWith('._') || rel.includes('__macosx/');
  }

  function classifyFile(file) {
    const ext = getExt(file.name || '');
    const mime = (file.type || '').toLowerCase();
    if (mime === 'application/pdf' || ext === 'pdf') return 'pdf';
    if (mime.startsWith('image/') || IMAGE_EXTS.has(ext)) return 'image';
    return 'other';
  }

  function toolFamily(tool) {
    return tool === 'merge-pdf' || tool === 'compress-pdf' || tool === 'split-pdf' ? 'pdf' : 'image';
  }

  function maxFilesForTool(tool = state.activeTool) {
    return toolFamily(tool) === 'pdf' ? MAX_PDF_FILES : MAX_PHOTO_FILES;
  }

  function isToolPage() {
    return ['photo-to-pdf', 'merge-pdf', 'compress-pdf', 'split-pdf', 'photo-resizer'].includes(state.pageType);
  }

  function createTinyThumbnail(img, canvas) {
    const w = img.naturalWidth || img.width || 1;
    const h = img.naturalHeight || img.height || 1;
    const maxThumb = 96;
    const scale = Math.min(1, maxThumb / Math.max(w, h));
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.68);
  }

  function updateRangeVisual(input) {
    if (!input) return;
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const val = Number(input.value || 0);
    const pct = ((val - min) / Math.max(1, max - min)) * 100;
    input.style.setProperty('--fill', `${pct}%`);
  }

  function setInlineProgress(pct, statusText) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (els.actionProgressFill) els.actionProgressFill.style.width = `${clamped}%`;
    if (els.actionProgressPct) els.actionProgressPct.textContent = `${clamped}%`;
    if (els.actionProgressStatus) els.actionProgressStatus.textContent = statusText;
  }

  function clearResults() {
    if (state.results) {
      for (const u of state.results.urls) {
        try { URL.revokeObjectURL(u); } catch (_) {}
      }
    }
    state.results = null;
    if (els.resultCard) els.resultCard.classList.add('hidden');
    if (els.resultDownloads) els.resultDownloads.innerHTML = '';
    if (els.resultItemsList) els.resultItemsList.innerHTML = '';
    setInlineProgress(0, t('statusReady'));
  }

  function showAlert(kind, message, actionButtons = []) {
    if (!els.alertContainer) return;
    els.alertContainer.innerHTML = '';
    if (!message) return;
    const box = document.createElement('div');
    box.className = `alert-banner ${kind}`;
    const span = document.createElement('span');
    span.textContent = message;
    box.appendChild(span);

    if (actionButtons.length) {
      const actions = document.createElement('div');
      actions.className = 'alert-actions';
      for (const act of actionButtons) {
        if (act.href) {
          const a = document.createElement('a');
          a.href = act.href;
          a.className = 'btn btn-primary btn-sm';
          a.textContent = act.label;
          actions.appendChild(a);
        } else {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn btn-primary btn-sm';
          b.textContent = act.label;
          b.addEventListener('click', act.onClick);
          actions.appendChild(b);
        }
      }
      box.appendChild(actions);
    }
    els.alertContainer.appendChild(box);
  }

  function clearAlert() {
    if (els.alertContainer) els.alertContainer.innerHTML = '';
  }

  function startTelemetry(stageText, totalCount) {
    const startMs = performance.now();
    if (els.progressPanel) els.progressPanel.classList.remove('hidden');
    if (els.progressStage) els.progressStage.textContent = stageText;
    updateTelemetry(0, totalCount, startMs, '', stageText);
    return startMs;
  }

  function updateTelemetry(done, total, startMs, currentName = '', stageText = null) {
    const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
    const elapsedSec = Math.max(0.05, (performance.now() - startMs) / 1000);
    let remainingText = '...';
    let estTotalText = '...';
    if (done > 0) {
      const rate = done / elapsedSec;
      const estTotal = total / rate;
      const rem = Math.max(0, estTotal - elapsedSec);
      remainingText = done >= total ? '0s' : `~${formatDuration(rem)}`;
      estTotalText = `~${formatDuration(estTotal)}`;
    }
    if (els.progressPct) els.progressPct.textContent = `${pct}%`;
    if (els.progressFill) els.progressFill.style.width = `${pct}%`;
    if (els.metricUploadedVal) {
      els.metricUploadedVal.textContent = `${done} / ${total}${currentName ? ` (${currentName.slice(0, 16)})` : ''}`;
    }
    if (els.metricElapsedVal) els.metricElapsedVal.textContent = formatDuration(elapsedSec);
    if (els.metricRemainingVal) els.metricRemainingVal.textContent = remainingText;
    if (els.metricTotalVal) els.metricTotalVal.textContent = estTotalText;

    const activeLabel =
      pct >= 100
        ? t('statusDone')
        : stageText || (state.isBusy ? t('statusProcessing') : t('statusReady'));
    setInlineProgress(pct, `${activeLabel} (${done}/${total})`);
  }

  function hideTelemetrySoon(delay = 900) {
    setTimeout(() => {
      if (!state.isBusy && els.progressPanel) {
        els.progressPanel.classList.add('hidden');
      }
    }, delay);
  }

  function loadImageElement(srcUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Unsupported or corrupted image file'));
      img.src = srcUrl;
    });
  }

  function canvasToBlob(canvas, mime, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas export failed'));
        },
        mime,
        quality
      );
    });
  }

  async function ensurePdfJsLoaded() {
    const PRIMARY_PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    const PRIMARY_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const FALLBACK_PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
    const FALLBACK_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';

    if (window.pdfjsLib) {
      if (!window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PRIMARY_WORKER;
      }
      return window.pdfjsLib;
    }

    const loadScript = (src) => new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error('Failed to load PDF rendering engine'));
      document.head.appendChild(s);
    });

    try {
      await loadScript(PRIMARY_PDFJS);
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PRIMARY_WORKER;
    } catch (_) {
      await loadScript(FALLBACK_PDFJS);
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = FALLBACK_WORKER;
    }

    return window.pdfjsLib;
  }

  function triggerDownload(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function applyLanguage(lang) {
    state.lang = lang === 'hi' ? 'hi' : 'en';
    localStorage.setItem('pixnaga_lang', state.lang);
    document.documentElement.lang = state.lang;

    const titleKey = state.pageType === 'home'
      ? 'pageTitle'
      : `pageTitle_${state.pageType.replace(/-/g, '_')}`;
    document.title = t(titleKey);

    els.langButtons().forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === state.lang);
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });

    renderManualCards();
    renderFaqItems();
    if (isToolPage()) {
      syncWorkspaceUI();
    }
    if (state.openLegalType) {
      renderLegalModal();
    }
    if (!state.isBusy && !state.results) {
      setInlineProgress(0, t('statusReady'));
    }
  }

  function renderLegalModal() {
    if (!els.legalModal || !state.openLegalType) return;
    const isPrivacy = state.openLegalType === 'privacy';
    const dict = window.PIXNAGA_I18N[state.lang] || window.PIXNAGA_I18N.en;
    els.legalModalTitle.textContent = isPrivacy ? dict.privacyModalTitle : dict.termsModalTitle;
    const paras = isPrivacy ? dict.privacyModalParagraphs : dict.termsModalParagraphs;
    els.legalModalBody.innerHTML = '';
    for (const text of paras) {
      const p = document.createElement('p');
      p.textContent = text;
      els.legalModalBody.appendChild(p);
    }
  }

  function openLegalModal(type) {
    state.openLegalType = type === 'terms' ? 'terms' : 'privacy';
    renderLegalModal();
    if (els.legalModal) els.legalModal.classList.remove('hidden');
  }

  function closeLegalModal() {
    state.openLegalType = null;
    if (els.legalModal) els.legalModal.classList.add('hidden');
  }

  function renderManualCards() {
    const grid = $('manualCardsGrid');
    if (!grid) return;
    const cards = (window.PIXNAGA_I18N[state.lang] || window.PIXNAGA_I18N.en).manualCards;
    grid.innerHTML = '';
    for (const c of cards) {
      const card = document.createElement('article');
      card.className = 'manual-card';
      const badge = document.createElement('span');
      badge.className = 'manual-step-badge';
      badge.textContent = c.badge;
      const h3 = document.createElement('h3');
      h3.textContent = c.title;
      const ul = document.createElement('ul');
      for (const line of c.items) {
        const li = document.createElement('li');
        li.textContent = line;
        ul.appendChild(li);
      }
      card.append(badge, h3, ul);
      grid.appendChild(card);
    }
  }

  function renderFaqItems() {
    const wrap = $('faqList');
    if (!wrap) return;
    const items = (window.PIXNAGA_I18N[state.lang] || window.PIXNAGA_I18N.en).faqItems;
    wrap.innerHTML = '';
    for (const item of items) {
      const det = document.createElement('details');
      det.className = 'faq-item';
      const sum = document.createElement('summary');
      sum.textContent = item.q;
      const p = document.createElement('p');
      p.textContent = item.a;
      det.append(sum, p);
      wrap.appendChild(det);
    }
  }

  function syncWorkspaceUI() {
    if (!isToolPage()) return;
    const tool = state.activeTool;
    const isPdf = toolFamily(tool) === 'pdf';

    if (els.fileInput) {
      els.fileInput.accept = isPdf ? 'application/pdf,.pdf' : 'image/*';
      els.fileInput.multiple = true;
    }

    const titleMap = {
      'photo-to-pdf': ['tabPhotoToPdfTitle', 'tabPhotoToPdfDesc', 'runPhotoToPdf'],
      'merge-pdf': ['tabMergePdfTitle', 'tabMergePdfDesc', 'runMergePdf'],
      'compress-pdf': ['tabCompressPdfTitle', 'tabCompressPdfDesc', 'runCompressPdf'],
      'split-pdf': ['tabSplitPdfTitle', 'tabSplitPdfDesc', 'runSplitPdf'],
      'photo-resizer': ['tabPhotoResizerTitle', 'tabPhotoResizerDesc', 'runPhotoResizer']
    };
    const [tKey, dKey, btnKey] = titleMap[tool];
    if (els.wsTitle) els.wsTitle.textContent = t(tKey);
    if (els.wsDesc) els.wsDesc.textContent = t(dKey);
    if (els.runActionBtn) els.runActionBtn.textContent = t(btnKey);

    if (els.uploadHeading) els.uploadHeading.textContent = t(isPdf ? 'uploadHeadingPdf' : 'uploadHeadingImg');
    if (els.uploadHint) els.uploadHint.textContent = t(isPdf ? 'uploadHintPdf' : 'uploadHintImg');
    if (els.capacityPill) els.capacityPill.textContent = t(isPdf ? 'capacityTextPdf' : 'capacityTextImg');
    if (els.selectFilesBtn) {
      els.selectFilesBtn.textContent =
        state.queue.length > 0
          ? t(isPdf ? 'addMoreBtnPdf' : 'addMoreBtnImg')
          : t(isPdf ? 'selectFilesBtnPdf' : 'selectFilesBtnImg');
    }

    const hasFiles = state.queue.length > 0;
    if (els.queueSection) els.queueSection.classList.toggle('hidden', !hasFiles);
    if (els.queueCountBadge) {
      els.queueCountBadge.textContent = `${state.queue.length} / ${maxFilesForTool(tool)} • ${formatBytes(totalQueueBytes())}`;
    }

    updateLiveSizeEstimates();
    updateBatchNotes();
    updateSplitPreview();
  }

  function updateBatchNotes() {
    if (els.resizerBatchNote) {
      els.resizerBatchNote.textContent = state.queue.length <= 1 ? t('resizerBatchNoteSingle') : t('resizerBatchNoteMulti');
    }
  }

  function totalQueueBytes() {
    return state.queue.reduce((acc, item) => acc + item.size, 0);
  }

  function updateLiveSizeEstimates() {
    const totalBytes = totalQueueBytes();
    const totalStr = totalBytes > 0 ? formatBytes(totalBytes) : '—';

    if (els.compressSlider) {
      const cPct = Number(els.compressSlider.value);
      state.compressPct = cPct;
      if (els.compressPctBadge) els.compressPctBadge.textContent = `${cPct}%`;
      updateRangeVisual(els.compressSlider);
      if (els.compressLiveOrig) els.compressLiveOrig.textContent = totalStr;
      if (els.compressLiveEst) {
        els.compressLiveEst.textContent =
          totalBytes > 0 ? `~${formatBytes((totalBytes * cPct) / 100)}` : `~${cPct}%`;
      }
    }

    if (els.resizerSlider) {
      const rPct = Number(els.resizerSlider.value);
      state.resizerPct = rPct;
      if (els.resizerPctBadge) els.resizerPctBadge.textContent = `${rPct}%`;
      updateRangeVisual(els.resizerSlider);
      if (els.resizerLiveOrig) els.resizerLiveOrig.textContent = totalStr;
      if (els.resizerLiveEst) {
        if (totalBytes > 0) {
          const targetApprox = formatBytes((totalBytes * rPct) / 100);
          els.resizerLiveEst.textContent =
            state.resizerRealEstimate && state.queue.length === 1
              ? `~${formatBytes(state.resizerRealEstimate)} (${rPct}%)`
              : `~${targetApprox} (${rPct}%)`;
        } else {
          els.resizerLiveEst.textContent = `~${rPct}%`;
        }
      }
    }
  }

  function buildSplitRanges(totalPages, perFile, remMode) {
    const k = Math.max(1, perFile);
    const fullCount = Math.floor(totalPages / k);
    const rem = totalPages % k;
    const ranges = [];
    for (let c = 0; c < fullCount; c++) {
      ranges.push({ start: c * k, count: k, isRemainder: false });
    }
    if (rem > 0) {
      if (remMode === 'single-pages') {
        for (let r = 0; r < rem; r++) {
          ranges.push({ start: fullCount * k + r, count: 1, isRemainder: true });
        }
      } else {
        ranges.push({ start: fullCount * k, count: rem, isRemainder: true });
      }
    }
    return { ranges, fullCount, rem, perFile: k };
  }

  function updateSplitPreview() {
    if (!els.splitLiveSummary || !els.splitPagesInput || !els.splitRemainderMode) return;
    const perFile = Math.max(1, parseInt(els.splitPagesInput.value, 10) || 1);
    state.splitPagesPerFile = perFile;
    const remMode = els.splitRemainderMode.value;

    document.querySelectorAll('[data-split-preset]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.splitPreset) === perFile);
    });

    const pdfItems = state.queue.filter((x) => x.kind === 'pdf');
    if (pdfItems.length === 0) {
      els.splitLiveSummary.textContent = t('splitUploadPrompt');
      return;
    }

    const totalPages = pdfItems.reduce((sum, item) => sum + (item.pageCount || 0), 0);
    if (totalPages <= 0) {
      els.splitLiveSummary.textContent = t('splitUploadPrompt');
      return;
    }

    let totalFull = 0;
    let totalRemPages = 0;
    let totalOutFiles = 0;
    for (const item of pdfItems) {
      const p = item.pageCount || 0;
      if (p <= 0) continue;
      const plan = buildSplitRanges(p, perFile, remMode);
      totalFull += plan.fullCount;
      totalRemPages += plan.rem;
      totalOutFiles += plan.ranges.length;
    }

    if (totalRemPages === 0) {
      els.splitLiveSummary.textContent = t('splitPreviewExact', {
        total: totalPages,
        per: perFile,
        full: totalFull
      });
    } else if (remMode === 'single-pages') {
      els.splitLiveSummary.textContent = t('splitPreviewRemMany', {
        total: totalPages,
        per: perFile,
        full: totalFull,
        rem: totalRemPages,
        files: totalOutFiles
      });
    } else {
      els.splitLiveSummary.textContent = t('splitPreviewRemOne', {
        total: totalPages,
        per: perFile,
        full: totalFull,
        rem: totalRemPages,
        files: totalOutFiles
      });
    }
  }

  function clearQueue(refreshUI = true) {
    for (const item of state.queue) {
      if (item.thumbUrl && item.thumbUrl.startsWith('blob:')) {
        try { URL.revokeObjectURL(item.thumbUrl); } catch (_) {}
      }
    }
    state.queue = [];
    state.resizerRealEstimate = null;
    if (refreshUI) {
      renderQueueList();
      syncWorkspaceUI();
    }
  }

  function renderQueueList() {
    if (!els.queueList) return;
    els.queueList.innerHTML = '';
    const canReorder = state.activeTool === 'photo-to-pdf' || state.activeTool === 'merge-pdf';

    state.queue.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'queue-item';

      if (item.kind === 'image' && item.thumbUrl) {
        const img = document.createElement('img');
        img.className = 'queue-thumb';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.src = item.thumbUrl;
        img.alt = item.name;
        row.appendChild(img);
      } else {
        const badge = document.createElement('div');
        badge.className = 'queue-thumb';
        badge.textContent = 'PDF';
        row.appendChild(badge);
      }

      const meta = document.createElement('div');
      meta.className = 'queue-meta';
      const nameEl = document.createElement('div');
      nameEl.className = 'queue-name';
      nameEl.textContent = `${idx + 1}. ${item.name}`;
      const subEl = document.createElement('div');
      subEl.className = 'queue-sub';
      const detail =
        item.kind === 'image' && item.width
          ? `${item.width}×${item.height} • ${formatBytes(item.size)}`
          : item.pageCount
          ? `${item.pageCount} pages • ${formatBytes(item.size)}`
          : formatBytes(item.size);
      subEl.textContent = detail;
      meta.append(nameEl, subEl);
      row.appendChild(meta);

      const acts = document.createElement('div');
      acts.className = 'queue-actions';
      if (canReorder) {
        const up = document.createElement('button');
        up.type = 'button';
        up.className = 'icon-mini-btn';
        up.textContent = '↑';
        up.disabled = idx === 0;
        up.addEventListener('click', () => moveQueueItem(idx, -1));

        const dn = document.createElement('button');
        dn.type = 'button';
        dn.className = 'icon-mini-btn';
        dn.textContent = '↓';
        dn.disabled = idx === state.queue.length - 1;
        dn.addEventListener('click', () => moveQueueItem(idx, 1));
        acts.append(up, dn);
      }

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'icon-mini-btn del';
      del.textContent = '✕';
      del.addEventListener('click', () => removeQueueItem(idx));
      acts.appendChild(del);

      row.appendChild(acts);
      els.queueList.appendChild(row);
    });
  }

  function moveQueueItem(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= state.queue.length) return;
    const [item] = state.queue.splice(index, 1);
    state.queue.splice(target, 0, item);
    renderQueueList();
  }

  function removeQueueItem(index) {
    const [removed] = state.queue.splice(index, 1);
    if (removed && removed.thumbUrl && removed.thumbUrl.startsWith('blob:')) {
      try { URL.revokeObjectURL(removed.thumbUrl); } catch (_) {}
    }
    renderQueueList();
    syncWorkspaceUI();
  }

  async function ingestFiles(fileList, isFolder = false) {
    if (state.isBusy) return;
    clearAlert();
    clearResults();

    const raw = Array.from(fileList || []).filter((f) => !isIgnoredSystemFile(f));
    if (raw.length === 0) {
      if (isFolder) showAlert('error', t('errFolderEmpty'));
      return;
    }

    if (isFolder) {
      const kinds = { image: 0, pdf: 0, other: 0 };
      const otherNames = [];
      let totalFolderBytes = 0;
      for (const f of raw) {
        totalFolderBytes += f.size || 0;
        const k = classifyFile(f);
        kinds[k]++;
        if (k === 'other' && otherNames.length < 3) otherNames.push(f.name);
      }

      if (kinds.other > 0 || (kinds.image > 0 && kinds.pdf > 0)) {
        const details =
          kinds.other > 0
            ? otherNames.join(', ')
            : `${kinds.image} images + ${kinds.pdf} PDFs`;
        showAlert('error', t('errFolderMixed', { details }));
        return;
      }

      const folderKind = kinds.pdf > 0 ? 'pdf' : 'image';
      const folderMaxCount = folderKind === 'pdf' ? MAX_PDF_FILES : MAX_PHOTO_FILES;

      if (raw.length > folderMaxCount) {
        showAlert('error', t('errFolderMaxFiles', { count: raw.length, max: folderMaxCount }));
        return;
      }

      if (totalFolderBytes > MAX_BATCH_BYTES) {
        showAlert('error', t('errFolderMaxSize600MB', { size: formatBytes(totalFolderBytes) }));
        return;
      }

      const currentKind = toolFamily(state.activeTool);
      if (folderKind !== currentKind) {
        if (folderKind === 'pdf') {
          showAlert('info', t('noticeSwitchToPdf', { count: raw.length }), [
            { label: t('switchMergeBtn'), href: TOOL_PAGES['merge-pdf'] },
            { label: t('switchSplitBtn'), href: TOOL_PAGES['split-pdf'] },
            { label: t('switchCompressBtn'), href: TOOL_PAGES['compress-pdf'] }
          ]);
        } else {
          showAlert('info', t('noticeSwitchToImg', { count: raw.length }), [
            { label: t('switchP2PBtn'), href: TOOL_PAGES['photo-to-pdf'] },
            { label: t('switchResizeBtn'), href: TOOL_PAGES['photo-resizer'] }
          ]);
        }
        return;
      }
      clearQueue(false);
    }

    const expectedKind = toolFamily(state.activeTool);
    const maxAllowed = maxFilesForTool(state.activeTool);
    const accepted = [];
    let skippedInvalid = 0;
    const wrongKindFiles = [];

    for (const f of raw) {
      const k = classifyFile(f);
      if (k === expectedKind) {
        accepted.push(f);
      } else if (k === 'image' || k === 'pdf') {
        wrongKindFiles.push(f);
      } else {
        skippedInvalid++;
      }
    }

    if (accepted.length === 0 && wrongKindFiles.length > 0 && state.queue.length === 0) {
      if (expectedKind === 'image') {
        showAlert('info', t('noticeSwitchToPdf', { count: wrongKindFiles.length }), [
          { label: t('switchMergeBtn'), href: TOOL_PAGES['merge-pdf'] },
          { label: t('switchSplitBtn'), href: TOOL_PAGES['split-pdf'] },
          { label: t('switchCompressBtn'), href: TOOL_PAGES['compress-pdf'] }
        ]);
      } else {
        showAlert('info', t('noticeSwitchToImg', { count: wrongKindFiles.length }), [
          { label: t('switchP2PBtn'), href: TOOL_PAGES['photo-to-pdf'] },
          { label: t('switchResizeBtn'), href: TOOL_PAGES['photo-resizer'] }
        ]);
      }
      return;
    }

    const alerts = [];
    if (skippedInvalid > 0 || wrongKindFiles.length > 0) {
      alerts.push(t('errInvalidFilesSkipped', { count: skippedInvalid + wrongKindFiles.length }));
    }

    const remainingSlots = Math.max(0, maxAllowed - state.queue.length);
    let runningBytes = totalQueueBytes();
    const withinLimits = [];
    let hitMaxCount = false;
    let hitMaxSize = false;

    for (const f of accepted) {
      if (withinLimits.length >= remainingSlots) {
        hitMaxCount = true;
        break;
      }
      if (runningBytes + (f.size || 0) > MAX_BATCH_BYTES) {
        hitMaxSize = true;
        continue;
      }
      withinLimits.push(f);
      runningBytes += f.size || 0;
    }

    if (hitMaxCount) alerts.push(t('errMaxFiles', { max: maxAllowed }));
    if (hitMaxSize) alerts.push(t('errMaxSize600MB'));
    if (alerts.length) showAlert('error', alerts.join(' '));

    if (withinLimits.length === 0) return;

    await processFileIngestion(withinLimits, expectedKind);
  }

  async function processFileIngestion(files, kind) {
    const sortedFiles = [...files].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
    );

    state.isBusy = true;
    state.cancelRequested = false;
    const startMs = startTelemetry(t('stageReading'), sortedFiles.length);
    let skippedDecodeCount = 0;
    const thumbCanvas = document.createElement('canvas');

    try {
      for (let i = 0; i < sortedFiles.length; i++) {
        if (state.cancelRequested) break;
        const file = sortedFiles[i];
        const entry = {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          file,
          name: file.name,
          size: file.size,
          kind,
          width: 0,
          height: 0,
          pageCount: 0,
          thumbUrl: null
        };

        if (kind === 'image') {
          const tmpUrl = URL.createObjectURL(file);
          try {
            const img = await loadImageElement(tmpUrl);
            entry.width = img.naturalWidth || img.width;
            entry.height = img.naturalHeight || img.height;
            entry.thumbUrl = createTinyThumbnail(img, thumbCanvas);
          } catch (_) {
            skippedDecodeCount++;
            updateTelemetry(i + 1, sortedFiles.length, startMs, file.name, t('statusUploading'));
            continue;
          } finally {
            URL.revokeObjectURL(tmpUrl);
          }
        } else if (kind === 'pdf' && window.PDFLib && (state.activeTool === 'split-pdf' || sortedFiles.length <= 35)) {
          try {
            const buf = await file.arrayBuffer();
            const doc = await window.PDFLib.PDFDocument.load(buf, { ignoreEncryption: true });
            entry.pageCount = doc.getPageCount();
          } catch (_) {
            entry.pageCount = 0;
          }
        }

        state.queue.push(entry);
        updateTelemetry(i + 1, sortedFiles.length, startMs, file.name, t('statusUploading'));
        await yieldFrame();
      }
    } finally {
      thumbCanvas.width = 0;
      thumbCanvas.height = 0;
      state.isBusy = false;
      hideTelemetrySoon(700);
      renderQueueList();
      syncWorkspaceUI();
      if (skippedDecodeCount > 0) {
        const skipMsg = t('errUnsupportedImagesSkipped', { count: skippedDecodeCount });
        const prev = els.alertContainer ? els.alertContainer.textContent.trim() : '';
        showAlert('error', prev ? `${prev} ${skipMsg}` : skipMsg);
      }
      if (state.activeTool === 'photo-resizer') {
        scheduleResizerRealEstimate();
      }
      if (!state.results) {
        setInlineProgress(0, t('statusReady'));
      }
    }
  }

  async function readEntryFiles(entry) {
    if (entry.isFile) {
      return new Promise((resolve) => entry.file((f) => resolve([f]), () => resolve([])));
    }
    if (entry.isDirectory) {
      const reader = entry.createReader();
      const allEntries = [];
      while (true) {
        const batch = await new Promise((resolve) => reader.readEntries(resolve, () => resolve([])));
        if (!batch || batch.length === 0) break;
        allEntries.push(...batch);
      }
      const nested = [];
      for (const child of allEntries) {
        const files = await readEntryFiles(child);
        nested.push(...files);
      }
      return nested;
    }
    return [];
  }

  async function runPhotoToPdf() {
    const startMs = startTelemetry(t('stageProcessing'), state.queue.length);
    const pdfDoc = await window.PDFLib.PDFDocument.create();

    const pageMode = els.p2pPageSize.value;
    const orientMode = els.p2pOrientation.value;
    const marginPt = Number(els.p2pMargin.value);
    const jpgQual = Number(els.p2pQuality.value);

    const PAGE_SIZES = { a4: [595.28, 841.89], letter: [612, 792] };
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    for (let i = 0; i < state.queue.length; i++) {
      if (state.cancelRequested) throw new Error('CANCELLED');
      const item = state.queue[i];
      const tmpUrl = URL.createObjectURL(item.file);
      let img;
      try {
        img = await loadImageElement(tmpUrl);
      } finally {
        URL.revokeObjectURL(tmpUrl);
      }

      const maxDim = 2400;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));

      canvas.width = w;
      canvas.height = h;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      const blob = await canvasToBlob(canvas, 'image/jpeg', jpgQual);
      const ab = await blob.arrayBuffer();
      const embedded = await pdfDoc.embedJpg(ab);

      let pageW, pageH;
      if (pageMode === 'fit') {
        pageW = w * 0.75 + marginPt * 2;
        pageH = h * 0.75 + marginPt * 2;
      } else {
        const [bw, bh] = PAGE_SIZES[pageMode] || PAGE_SIZES.a4;
        const landscape = orientMode === 'landscape' || (orientMode === 'auto' && w > h);
        pageW = landscape ? bh : bw;
        pageH = landscape ? bw : bh;
      }

      const page = pdfDoc.addPage([pageW, pageH]);
      const availW = Math.max(10, pageW - marginPt * 2);
      const availH = Math.max(10, pageH - marginPt * 2);
      const fitScale = Math.min(availW / w, availH / h);
      const drawW = w * fitScale;
      const drawH = h * fitScale;
      page.drawImage(embedded, {
        x: (pageW - drawW) / 2,
        y: (pageH - drawH) / 2,
        width: drawW,
        height: drawH
      });
      canvas.width = 0;
      canvas.height = 0;

      updateTelemetry(i + 1, state.queue.length, startMs, item.name, t('statusProcessing'));
      await yieldFrame();
    }

    const pdfBytes = await pdfDoc.save();
    const outName = (els.p2pFileName.value.trim() || 'PixNaga-photos').replace(/\.pdf$/i, '') + '.pdf';
    return {
      single: { name: outName, blob: new Blob([pdfBytes], { type: 'application/pdf' }), origSize: totalQueueBytes() },
      items: [],
      elapsedSec: (performance.now() - startMs) / 1000
    };
  }

  async function runMergePdf() {
    if (state.queue.length < 2) {
      showAlert('error', t('errNeedMin2Merge'));
      return null;
    }
    const startMs = startTelemetry(t('stageProcessing'), state.queue.length);
    const merged = await window.PDFLib.PDFDocument.create();

    for (let i = 0; i < state.queue.length; i++) {
      if (state.cancelRequested) throw new Error('CANCELLED');
      const item = state.queue[i];
      const buf = await item.file.arrayBuffer();
      const doc = await window.PDFLib.PDFDocument.load(buf, { ignoreEncryption: true });
      const copied = await merged.copyPages(doc, doc.getPageIndices());
      copied.forEach((p) => merged.addPage(p));
      updateTelemetry(i + 1, state.queue.length, startMs, item.name, t('statusProcessing'));
      await yieldFrame();
    }

    const bytes = await merged.save();
    return {
      single: { name: 'PixNaga-merged.pdf', blob: new Blob([bytes], { type: 'application/pdf' }), origSize: totalQueueBytes() },
      items: [],
      elapsedSec: (performance.now() - startMs) / 1000
    };
  }

  async function compressOnePdfSmart(file, targetPct, mode) {
    const origBytes = await file.arrayBuffer();
    const targetBytes = Math.round(origBytes.byteLength * (targetPct / 100));

    const losslessDoc = await window.PDFLib.PDFDocument.load(origBytes, { ignoreEncryption: true });
    const losslessOut = await losslessDoc.save({ useObjectStreams: true });

    if (mode === 'lossless') {
      const chosen = losslessOut.byteLength < origBytes.byteLength ? losslessOut : new Uint8Array(origBytes);
      return new Blob([chosen], { type: 'application/pdf' });
    }

    const pdfjsLib = await ensurePdfJsLoaded();
    const srcPdf = await pdfjsLib.getDocument({ data: origBytes.slice(0) }).promise;
    const numPages = srcPdf.numPages;

    const ratio = targetPct / 100;
    const renderScale = ratio <= 0.3 ? 0.85 : ratio <= 0.6 ? 1.15 : 1.45;
    let jpgQual = Math.max(0.22, Math.min(0.88, ratio * 0.94));

    async function renderWithQuality(q, sc) {
      const outDoc = await window.PDFLib.PDFDocument.create();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      for (let p = 1; p <= numPages; p++) {
        if (state.cancelRequested) throw new Error('CANCELLED');
        const page = await srcPdf.getPage(p);
        const vpOrig = page.getViewport({ scale: 1 });
        const vp = page.getViewport({ scale: sc });
        const safe = safeCanvasDims(vp.width, vp.height, 6000000);
        canvas.width = safe.width;
        canvas.height = safe.height;
        const scaledVp = page.getViewport({ scale: sc * safe.scale });
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: scaledVp }).promise;
        const imgBlob = await canvasToBlob(canvas, 'image/jpeg', q);
        const jpgBuf = await imgBlob.arrayBuffer();
        const embedded = await outDoc.embedJpg(jpgBuf);
        const pdfPage = outDoc.addPage([vpOrig.width, vpOrig.height]);
        pdfPage.drawImage(embedded, { x: 0, y: 0, width: vpOrig.width, height: vpOrig.height });
        canvas.width = 0;
        canvas.height = 0;
        page.cleanup();
      }
      return await outDoc.save({ useObjectStreams: true });
    }

    let bestBytes = await renderWithQuality(jpgQual, renderScale);

    if (numPages <= 25 && bestBytes.byteLength > targetBytes * 1.18 && jpgQual > 0.24) {
      const adjustFactor = targetBytes / bestBytes.byteLength;
      const nextQual = Math.max(0.16, Math.min(0.85, jpgQual * adjustFactor * 0.9));
      const nextScale = adjustFactor < 0.6 ? Math.max(0.7, renderScale * 0.8) : renderScale;
      const pass2 = await renderWithQuality(nextQual, nextScale);
      if (pass2.byteLength < bestBytes.byteLength) bestBytes = pass2;
    }

    srcPdf.destroy();

    const candidates = [new Uint8Array(origBytes), losslessOut, bestBytes];
    candidates.sort((a, b) => a.byteLength - b.byteLength);
    return new Blob([candidates[0]], { type: 'application/pdf' });
  }

  async function runCompressPdf() {
    const startMs = startTelemetry(t('stageProcessing'), state.queue.length);
    const targetPct = state.compressPct;
    const mode = els.compressMode.value;
    const outputs = [];

    for (let i = 0; i < state.queue.length; i++) {
      if (state.cancelRequested) throw new Error('CANCELLED');
      const item = state.queue[i];
      const outBlob = await compressOnePdfSmart(item.file, targetPct, mode);
      outputs.push({ name: `${baseName(item.name)}-compressed.pdf`, blob: outBlob, origSize: item.size });
      updateTelemetry(i + 1, state.queue.length, startMs, item.name, t('statusProcessing'));
      await yieldFrame();
    }

    if (outputs.length === 1) {
      return { single: outputs[0], items: [], elapsedSec: (performance.now() - startMs) / 1000 };
    }

    const zip = new window.JSZip();
    const folder = zip.folder('PixNaga-compressed-pdfs');
    for (const out of outputs) folder.file(out.name, out.blob);
    const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 3 } });
    return { zip: { name: 'PixNaga-compressed-pdfs.zip', blob: zipBlob }, items: outputs, elapsedSec: (performance.now() - startMs) / 1000 };
  }

  async function runSplitPdf() {
    const perFile = Math.max(1, parseInt(els.splitPagesInput.value, 10) || 1);
    const remMode = els.splitRemainderMode.value;
    const loadedDocs = [];
    let totalOutputParts = 0;

    for (const item of state.queue) {
      try {
        const buf = await item.file.arrayBuffer();
        const doc = await window.PDFLib.PDFDocument.load(buf, { ignoreEncryption: true });
        const totalPages = doc.getPageCount();
        item.pageCount = totalPages;
        const plan = buildSplitRanges(totalPages, perFile, remMode);
        loadedDocs.push({ item, doc, totalPages, ranges: plan.ranges });
        totalOutputParts += plan.ranges.length;
      } catch (_) {
        throw new Error(t('errPdfLoadFailed'));
      }
    }

    if (totalOutputParts === 0) return null;

    const startMs = startTelemetry(t('stageProcessing'), totalOutputParts);
    const outputs = [];
    const multiSource = loadedDocs.length > 1;
    let doneCount = 0;

    for (const entry of loadedDocs) {
      const stem = baseName(entry.item.name);
      const padLen = Math.max(2, String(entry.ranges.length).length);

      for (let idx = 0; idx < entry.ranges.length; idx++) {
        if (state.cancelRequested) throw new Error('CANCELLED');
        const range = entry.ranges[idx];
        const outDoc = await window.PDFLib.PDFDocument.create();
        const indices = [];
        for (let p = 0; p < range.count; p++) indices.push(range.start + p);
        const copied = await outDoc.copyPages(entry.doc, indices);
        copied.forEach((pg) => outDoc.addPage(pg));
        const outBytes = await outDoc.save();
        const blob = new Blob([outBytes], { type: 'application/pdf' });

        const partNo = String(idx + 1).padStart(padLen, '0');
        const pFrom = range.start + 1;
        const pTo = range.start + range.count;
        const pageTag = pFrom === pTo ? `p${pFrom}` : `p${pFrom}-${pTo}`;
        const remTag = range.isRemainder ? '-remainder' : '';
        const prefix = multiSource ? `${stem}-` : `${stem}-unmerged-`;
        const outName = `${prefix}part-${partNo}_${pageTag}${remTag}.pdf`;

        outputs.push({ name: outName, blob, origSize: 0 });
        doneCount++;
        updateTelemetry(doneCount, totalOutputParts, startMs, outName, t('statusProcessing'));
        if (doneCount % 3 === 0) await yieldFrame();
      }
    }

    if (outputs.length === 1) {
      return { single: outputs[0], items: [], elapsedSec: (performance.now() - startMs) / 1000 };
    }

    const zip = new window.JSZip();
    const folder = zip.folder('PixNaga-unmerged-pdfs');
    for (const out of outputs) folder.file(out.name, out.blob);
    const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 3 } });
    return { zip: { name: 'PixNaga-unmerged-pdfs.zip', blob: zipBlob }, items: outputs, elapsedSec: (performance.now() - startMs) / 1000 };
  }

  function formatToMimeExt(fmt, origName) {
    if (fmt === 'same') {
      const ext = getExt(origName);
      if (ext === 'png') return { mime: 'image/png', ext: 'png' };
      if (ext === 'webp') return { mime: 'image/webp', ext: 'webp' };
      return { mime: 'image/jpeg', ext: 'jpg' };
    }
    if (fmt === 'png') return { mime: 'image/png', ext: 'png' };
    if (fmt === 'webp') return { mime: 'image/webp', ext: 'webp' };
    return { mime: 'image/jpeg', ext: 'jpg' };
  }

  function computeTargetDims(srcW, srcH) {
    const preset = els.resizerDimPreset.value;
    let maxW = Infinity;
    let maxH = Infinity;
    if (preset === '1920') { maxW = 1920; maxH = 1920; }
    else if (preset === '1280') { maxW = 1280; maxH = 1280; }
    else if (preset === '800') { maxW = 800; maxH = 800; }
    else if (preset === 'custom') {
      maxW = Math.max(16, Number(els.resizerCustomW.value) || srcW);
      maxH = Math.max(16, Number(els.resizerCustomH.value) || srcH);
    }

    const ratio = Math.min(1, maxW / srcW, maxH / srcH);
    return safeCanvasDims(Math.max(1, Math.round(srcW * ratio)), Math.max(1, Math.round(srcH * ratio)));
  }

  async function resizePhotoToTarget(img, origSize, origName, targetPct, fmt) {
    const { mime, ext } = formatToMimeExt(fmt, origName);
    const targetBytes = Math.max(2048, Math.round(origSize * (targetPct / 100)));
    const baseDims = computeTargetDims(img.naturalWidth || img.width, img.naturalHeight || img.height);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    const drawScaled = (w, h) => {
      canvas.width = w;
      canvas.height = h;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (mime === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
    };

    drawScaled(baseDims.width, baseDims.height);

    let bestBlob;
    if (mime === 'image/png') {
      bestBlob = await canvasToBlob(canvas, 'image/png');
      if (bestBlob.size > targetBytes * 1.15 && targetPct < 98) {
        const downScale = Math.max(0.2, Math.sqrt(targetBytes / bestBlob.size) * 0.95);
        drawScaled(Math.max(16, Math.round(baseDims.width * downScale)), Math.max(16, Math.round(baseDims.height * downScale)));
        bestBlob = await canvasToBlob(canvas, 'image/png');
      }
    } else {
      let lo = 0.08, hi = 0.96;
      bestBlob = await canvasToBlob(canvas, mime, 0.78);
      for (let step = 0; step < 5; step++) {
        const mid = (lo + hi) / 2;
        const b = await canvasToBlob(canvas, mime, mid);
        bestBlob = b;
        if (b.size > targetBytes) hi = mid;
        else lo = mid;
      }
      if (bestBlob.size > targetBytes * 1.2 && targetPct < 55) {
        const ds = Math.max(0.14, Math.sqrt(targetBytes / bestBlob.size) * 0.92);
        drawScaled(Math.max(24, Math.round(baseDims.width * ds)), Math.max(24, Math.round(baseDims.height * ds)));
        let qLo = 0.35, qHi = 0.88;
        bestBlob = await canvasToBlob(canvas, mime, 0.72);
        for (let step = 0; step < 3; step++) {
          const mid = (qLo + qHi) / 2;
          const b = await canvasToBlob(canvas, mime, mid);
          bestBlob = b;
          if (b.size > targetBytes) qHi = mid;
          else qLo = mid;
        }
      }
    }

    canvas.width = 0;
    canvas.height = 0;
    return { blob: bestBlob, name: `${baseName(origName)}-resized.${ext}` };
  }

  let resizerDebounceTimer = null;
  function scheduleResizerRealEstimate() {
    clearTimeout(resizerDebounceTimer);
    if (state.activeTool !== 'photo-resizer' || state.queue.length !== 1 || !els.resizerFormat) {
      state.resizerRealEstimate = null;
      updateLiveSizeEstimates();
      return;
    }
    const first = state.queue[0];
    if (!first || first.size > 15 * 1024 * 1024) {
      state.resizerRealEstimate = null;
      updateLiveSizeEstimates();
      return;
    }
    resizerDebounceTimer = setTimeout(async () => {
      const tmpUrl = URL.createObjectURL(first.file);
      try {
        const img = await loadImageElement(tmpUrl);
        const res = await resizePhotoToTarget(img, first.size, first.name, state.resizerPct, els.resizerFormat.value);
        state.resizerRealEstimate = res.blob.size;
        updateLiveSizeEstimates();
      } catch (_) {
      } finally {
        URL.revokeObjectURL(tmpUrl);
      }
    }, 280);
  }

  async function runPhotoResizer() {
    const startMs = startTelemetry(t('stageProcessing'), state.queue.length);
    const fmt = els.resizerFormat.value;
    const pct = state.resizerPct;
    const isSingle = state.queue.length === 1;
    const outputs = [];
    const zip = isSingle ? null : new window.JSZip();
    const folder = zip ? zip.folder('PixNaga-resized-photos') : null;

    for (let i = 0; i < state.queue.length; i++) {
      if (state.cancelRequested) throw new Error('CANCELLED');
      const item = state.queue[i];
      const tmpUrl = URL.createObjectURL(item.file);
      let res;
      try {
        const img = await loadImageElement(tmpUrl);
        res = await resizePhotoToTarget(img, item.size, item.name, pct, fmt);
      } finally {
        URL.revokeObjectURL(tmpUrl);
      }
      if (folder) folder.file(res.name, res.blob);
      outputs.push({ name: res.name, blob: res.blob, origSize: item.size });
      updateTelemetry(i + 1, state.queue.length, startMs, item.name, t('statusProcessing'));
      await yieldFrame();
    }

    if (isSingle) {
      return { single: outputs[0], items: [], elapsedSec: (performance.now() - startMs) / 1000 };
    }

    const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 3 } });
    return { zip: { name: 'PixNaga-resized-photos.zip', blob: zipBlob }, items: outputs, elapsedSec: (performance.now() - startMs) / 1000 };
  }

  async function handleRunTool() {
    if (state.isBusy) return;
    clearAlert();
    if (state.queue.length === 0) {
      showAlert('error', t('errNeedMin1'));
      return;
    }

    clearResults();
    state.isBusy = true;
    state.cancelRequested = false;
    if (els.runActionBtn) els.runActionBtn.disabled = true;

    try {
      let res = null;
      if (state.activeTool === 'photo-to-pdf') res = await runPhotoToPdf();
      else if (state.activeTool === 'merge-pdf') res = await runMergePdf();
      else if (state.activeTool === 'compress-pdf') res = await runCompressPdf();
      else if (state.activeTool === 'split-pdf') res = await runSplitPdf();
      else if (state.activeTool === 'photo-resizer') res = await runPhotoResizer();

      if (res) {
        setInlineProgress(100, t('statusDone'));
        renderResults(res);
      }
    } catch (err) {
      if (err && err.message === 'CANCELLED') {
        setInlineProgress(0, t('statusReady'));
        showAlert('info', state.lang === 'hi' ? 'प्रोसेसिंग रोक दी गई।' : 'Processing cancelled.');
      } else {
        setInlineProgress(0, t('statusReady'));
        showAlert('error', err ? err.message : 'Processing failed.');
      }
    } finally {
      state.isBusy = false;
      if (els.runActionBtn) els.runActionBtn.disabled = false;
      hideTelemetrySoon(1000);
    }
  }

  function renderResults(res) {
    if (!els.resultCard) return;
    const urls = [];
    els.resultDownloads.innerHTML = '';
    els.resultItemsList.innerHTML = '';

    const timeLabel = formatDuration(res.elapsedSec);
    if (res.single) {
      const url = URL.createObjectURL(res.single.blob);
      urls.push(url);
      const savedPct = res.single.origSize > 0 ? Math.round((1 - res.single.blob.size / res.single.origSize) * 100) : 0;
      const pctText = savedPct > 0 ? ` (${savedPct}% smaller)` : '';
      els.resultStats.textContent = `${res.single.name} • ${formatBytes(res.single.blob.size)}${pctText} • ${timeLabel}`;

      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'btn btn-success';
      dlBtn.textContent = `${t('downloadDirectBtn')} (${res.single.name})`;
      dlBtn.addEventListener('click', () => triggerDownload(url, res.single.name));
      els.resultDownloads.appendChild(dlBtn);
    } else if (res.zip) {
      const url = URL.createObjectURL(res.zip.blob);
      urls.push(url);
      const totalOut = res.items.reduce((a, b) => a + b.blob.size, 0);
      els.resultStats.textContent = `${res.items.length} files • ${formatBytes(totalOut)} • ${timeLabel}`;

      const zipBtn = document.createElement('button');
      zipBtn.type = 'button';
      zipBtn.className = 'btn btn-success';
      zipBtn.textContent = `${t('downloadZipBtn')} (${res.zip.name})`;
      zipBtn.addEventListener('click', () => triggerDownload(url, res.zip.name));
      els.resultDownloads.appendChild(zipBtn);

      const subLbl = document.createElement('div');
      subLbl.style.cssText = 'font-size:0.8rem;font-weight:700;margin-top:6px;color:#065f46;';
      subLbl.textContent = t('individualFilesLabel');
      els.resultItemsList.appendChild(subLbl);

      for (const item of res.items) {
        const iUrl = URL.createObjectURL(item.blob);
        urls.push(iUrl);
        const row = document.createElement('div');
        row.className = 'result-item-row';
        const nm = document.createElement('span');
        nm.textContent = `${item.name} (${formatBytes(item.blob.size)})`;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-secondary btn-sm';
        b.textContent = t('downloadDirectBtn');
        b.addEventListener('click', () => triggerDownload(iUrl, item.name));
        row.append(nm, b);
        els.resultItemsList.appendChild(row);
      }
    }

    state.results = { urls };
    els.resultCard.classList.remove('hidden');
    els.resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function bindEvents() {
    els.langButtons().forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });

    if (els.privacyLinkBtn) els.privacyLinkBtn.addEventListener('click', () => openLegalModal('privacy'));
    if (els.termsLinkBtn) els.termsLinkBtn.addEventListener('click', () => openLegalModal('terms'));
    if (els.legalModalBackdrop) els.legalModalBackdrop.addEventListener('click', closeLegalModal);
    if (els.legalModalCloseBtn) els.legalModalCloseBtn.addEventListener('click', closeLegalModal);
    if (els.legalModalOkBtn) els.legalModalOkBtn.addEventListener('click', closeLegalModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.openLegalType) closeLegalModal();
    });

    if (!isToolPage()) return;

    if (els.uploadFolderBtn && els.folderInput) {
      els.uploadFolderBtn.addEventListener('click', () => {
        els.folderInput.value = '';
        els.folderInput.click();
      });
    }
    if (els.fileInput) {
      els.fileInput.addEventListener('change', (e) => {
        const picked = Array.from(e.target.files || []);
        e.target.value = '';
        if (picked.length) ingestFiles(picked, false);
      });
    }
    if (els.folderInput) {
      els.folderInput.addEventListener('change', (e) => {
        const picked = Array.from(e.target.files || []);
        e.target.value = '';
        if (picked.length) ingestFiles(picked, true);
      });
    }

    if (els.uploadZone) {
      els.uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        els.uploadZone.classList.add('drag-over');
      });
      els.uploadZone.addEventListener('dragleave', () => {
        els.uploadZone.classList.remove('drag-over');
      });
      els.uploadZone.addEventListener('drop', async (e) => {
        e.preventDefault();
        els.uploadZone.classList.remove('drag-over');
        const items = Array.from(e.dataTransfer.items || []);
        const hasDir = items.some((it) => it.webkitGetAsEntry && it.webkitGetAsEntry()?.isDirectory);
        if (hasDir) {
          const collected = [];
          for (const it of items) {
            const entry = it.webkitGetAsEntry();
            if (entry) {
              const files = await readEntryFiles(entry);
              collected.push(...files);
            }
          }
          ingestFiles(collected, true);
        } else if (e.dataTransfer.files.length) {
          ingestFiles(e.dataTransfer.files, false);
        }
      });
    }

    if (els.clearQueueBtn) {
      els.clearQueueBtn.addEventListener('click', () => {
        clearQueue(true);
        clearAlert();
        clearResults();
      });
    }
    if (els.cancelBtn) els.cancelBtn.addEventListener('click', () => { state.cancelRequested = true; });
    if (els.runActionBtn) els.runActionBtn.addEventListener('click', handleRunTool);

    if (els.compressSlider) els.compressSlider.addEventListener('input', updateLiveSizeEstimates);
    if (els.resizerSlider) {
      els.resizerSlider.addEventListener('input', () => {
        updateLiveSizeEstimates();
        scheduleResizerRealEstimate();
      });
    }
    if (els.resizerFormat) els.resizerFormat.addEventListener('change', scheduleResizerRealEstimate);
    if (els.resizerDimPreset) {
      els.resizerDimPreset.addEventListener('change', () => {
        if (els.resizerCustomDims) {
          els.resizerCustomDims.classList.toggle('hidden', els.resizerDimPreset.value !== 'custom');
        }
        scheduleResizerRealEstimate();
      });
    }
    if (els.resizerCustomW) els.resizerCustomW.addEventListener('input', scheduleResizerRealEstimate);
    if (els.resizerCustomH) els.resizerCustomH.addEventListener('input', scheduleResizerRealEstimate);

    if (els.splitPagesInput) els.splitPagesInput.addEventListener('input', updateSplitPreview);
    if (els.splitRemainderMode) els.splitRemainderMode.addEventListener('change', updateSplitPreview);
    document.querySelectorAll('[data-split-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (els.splitPagesInput) els.splitPagesInput.value = btn.dataset.splitPreset;
        updateSplitPreview();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    state.pageType = document.body.dataset.page || 'home';
    if (isToolPage()) {
      state.activeTool = state.pageType;
    }
    cacheElements();
    bindEvents();
    if (els.compressSlider) updateRangeVisual(els.compressSlider);
    if (els.resizerSlider) updateRangeVisual(els.resizerSlider);
    applyLanguage(state.lang);
  });
})();
