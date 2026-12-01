(() => {
  const navPaths = {
    first:'M5 5v14M17 6l-6 6 6 6', previous:'M15 6l-6 6 6 6',
    next:'M9 6l6 6-6 6', last:'M19 5v14M7 6l6 6-6 6',
    expand:'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5',
    collapse:'M3 8h5V3M21 8h-5V3M8 21v-5H3M16 21v-5h5'
  };
  window.slideNavIcon = name => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${navPaths[name] || navPaths.next}"/></svg>`;

  // Shared by the full viewer and the agenda's inline slide previews.
  window.bindSlidePageInput = (status, getState, jump) => {
    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'numeric';
    input.pattern = '[0-9]*';
    input.className = 'slide-page-input';
    input.setAttribute('data-slide-page-input', '');
    input.setAttribute('aria-label', 'Slide number / スライド番号');
    input.title = 'Enter a slide number / スライド番号を入力';
    const count = document.createElement('span');
    status.replaceChildren(input, count);
    const sync = () => {
      const {page, total, busy} = getState();
      input.value = String(page);
      input.disabled = !!busy;
      count.textContent = total ? ` / ${total}` : ' / …';
    };
    const commit = async () => {
      const value = input.value.trim();
      const {page, total, busy} = getState();
      if (busy || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) { sync(); return; }
      const target = Math.max(1, total ? Math.min(total, Number(value)) : Number(value));
      try { if (target !== page) await jump(target); } finally { sync(); }
    };
    input.addEventListener('keydown', event => {
      event.stopPropagation();
      if (event.key === 'Enter') { event.preventDefault(); commit(); }
      if (event.key === 'Escape') { event.preventDefault(); sync(); }
    });
    input.addEventListener('change', commit);
    input.addEventListener('focus', () => input.select());
    sync();
    return sync;
  };
  // Deliberate horizontal swipes only: leave taps, scrolling and pinch zoom alone.
  window.bindSlideSwipe = (surface, previous, next, {canSwipe = () => true, trackpad = false} = {}) => {
    let start = null, ignoreClickUntil = 0;
    const allowed = target => surface.dataset?.slideDrawing !== 'true' &&
      surface.dataset?.slideZoomed !== 'true' && canSwipe(target);
    surface.addEventListener('touchstart', event => {
      ignoreClickUntil = 0;
      start = event.touches.length === 1 && allowed(event.target) ? {
        id: event.touches[0].identifier, target: event.target,
        x: event.touches[0].clientX, y: event.touches[0].clientY, time: Date.now()
      } : null;
    }, { passive: true });
    surface.addEventListener('touchmove', event => {
      if (event.touches.length !== 1) start = null;
      if (!start) return;
      const touch = event.touches[0];
      const dx = Math.abs(touch.clientX - start.x), dy = Math.abs(touch.clientY - start.y);
      if (touch.identifier !== start.id || (dy >= 18 && dy > dx)) start = null;
    }, { passive: true });
    surface.addEventListener('touchcancel', () => { start = null; }, { passive: true });
    surface.addEventListener('touchend', event => {
      const origin = start;
      start = null;
      if (!origin || !allowed(origin.target) || event.touches.length || event.changedTouches.length !== 1) return;
      const touch = event.changedTouches[0];
      if (touch.identifier !== origin.id) return;
      const dx = touch.clientX - origin.x;
      const dy = touch.clientY - origin.y;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5 || Date.now() - origin.time > 1000) return;
      ignoreClickUntil = Date.now() + 400;
      (dx < 0 ? next : previous)();
    }, { passive: true });
    surface.addEventListener('click', event => {
      if (Date.now() < ignoreClickUntil) {
        ignoreClickUntil = 0;
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    if (trackpad) {
      // Treat inertial wheel events from one flick as a single navigation action.
      let last = -Infinity, travel = 0, navigated = false;
      surface.addEventListener('wheel', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || !allowed(event.target) ||
            Math.abs(event.deltaX) <= Math.abs(event.deltaY) * 1.5) return;
        if (event.timeStamp - last > 240) { travel = 0; navigated = false; }
        last = event.timeStamp;
        if (event.cancelable) event.preventDefault();
        if (navigated) return;
        const delta = event.deltaX * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? surface.clientWidth : 1);
        travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
        if (Math.abs(travel) >= 64) {
          navigated = true;
          (travel > 0 ? next : previous)();
        }
      }, { passive: false });
    }
  };

  const documents = new Map();
  function loadPdf(path) {
    if (!documents.has(path)) {
      documents.set(path, (async () => {
        if (!window.pdfjsLib) throw new Error('PDF renderer unavailable');
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/vendor/pdfjs/pdf.worker.min.js?v=3.11.174';
        const response = await fetch(new URL(encodeURI(path), location.href), { cache: 'no-cache' });
        if (!response.ok) throw new Error('PDF unavailable');
        return pdfjsLib.getDocument({ data: await response.arrayBuffer() }).promise;
      })().catch(error => { documents.delete(path); throw error; }));
    }
    return documents.get(path);
  }

  function init(card) {
    if (card.dataset.browsingReady) return;
    card.dataset.browsingReady = 'true';
    const cover = card.querySelector('.slide-cover');
    const canvas = card.querySelector('[data-slide-canvas]');
    const image = cover.querySelector('img');
    const first = card.querySelector('[data-slide-first]');
    const previous = card.querySelector('[data-slide-previous]');
    const next = card.querySelector('[data-slide-next]');
    const last = card.querySelector('[data-slide-last]');
    const status = card.querySelector('[data-slide-status]');
    const links = [cover, card.querySelector('.slide-preview-button')].filter(Boolean);
    let pageNumber = 1, total = 0, busy = false;
    const syncPageInput = window.bindSlidePageInput(status,
      () => ({page:pageNumber, total, busy}), target => showPage(target-pageNumber));
    const sync = () => {
      previous.disabled = busy || pageNumber === 1;
      if(first)first.disabled = previous.disabled;
      next.disabled = busy || (total > 0 && pageNumber === total);
      if(last)last.disabled = next.disabled;
      syncPageInput();
      cover.setAttribute('aria-busy', String(busy));
      links.forEach(link => {
        const url = new URL(link.href, location.href);
        url.searchParams.set('page', String(pageNumber));
        link.href = url.href;
      });
    };
    async function showPage(delta) {
      if (busy || (delta < 0 && pageNumber === 1) || (delta > 0 && total && pageNumber === total)) return;
      const originFocus=document.activeElement;
      let cancelled=false;
      busy = true;
      sync();
      try {
        const pdf = await loadPdf(card.dataset.slidePdf);
        total = pdf.numPages;
        const target = Math.max(1, Math.min(total, pageNumber + delta));
        if(!await window.confirmSlideAdvance(pdf,pageNumber,target,card)){cancelled=true;return;}
        const page = await pdf.getPage(target);
        const base = page.getViewport({ scale: 1 });
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: Math.min(2, Math.max(300, cover.clientWidth) * pixelRatio / base.width) });
        // Render offscreen so a slow render never exposes a partially drawn slide.
        const buffer = document.createElement('canvas');
        buffer.width = Math.ceil(viewport.width);
        buffer.height = Math.ceil(viewport.height);
        await page.render({ canvasContext: buffer.getContext('2d'), viewport }).promise;
        canvas.width = buffer.width;
        canvas.height = buffer.height;
        canvas.getContext('2d').drawImage(buffer, 0, 0);
        canvas.hidden = false;
        if (image) image.hidden = true;
        cover.querySelector('[data-slide-placeholder]')?.remove();
        canvas.setAttribute('aria-label', `${card.dataset.slideTitle} · ${target} / ${total}`);
        pageNumber = target;
      } catch (error) {
        console.error('Slide thumbnail preview failed:', error);
        status.title = document.documentElement.dataset.language === 'en' ? 'Open preview' : 'プレビューを開く';
      } finally {
        busy = false;
        sync();
        if(cancelled&&originFocus?.isConnected)originFocus.focus({preventScroll:true});
      }
    }
    first?.addEventListener('click', () => showPage(1 - pageNumber));
    last?.addEventListener('click', () => showPage(Infinity));
    previous.addEventListener('click', () => showPage(-1));
    next.addEventListener('click', () => showPage(1));
    window.bindSlideSwipe(cover, () => showPage(-1), () => showPage(1));
    card.addEventListener('keydown', event => {
      if (event.target.matches?.('input,textarea,select,[contenteditable]')) return;
      if(document.querySelector('.slide-answer-confirm[open]'))return;
      if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      showPage(event.key === 'ArrowLeft' ? -1 : 1);
    });
    sync();
    // Preserve the fast static cover; only fetch a full deck when someone browses it.
    if (!image) {
      const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect();
          showPage(0);
        }
      });
      observer.observe(cover);
    }
  }
  const scan = () => document.querySelectorAll('[data-slide-pdf]').forEach(init);
  document.addEventListener('statsb:agenda-rendered', scan);
  scan();
})();
