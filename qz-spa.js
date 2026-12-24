/* QZ SPA Navigation — Fast, leak-free client-side transitions across all QZ pages. */
(() => {
  if (window.__QZ_SPA_INSTALLED__) return;
  window.__QZ_SPA_INSTALLED__ = true;

  const routerScript = document.currentScript || document.querySelector('script[data-qz-spa-router]');
  const currentUrl = () => new URL(location.href);

  function isInternalPageLink(anchor) {
    if (!anchor || !anchor.href || anchor.hasAttribute('download')) return false;
    if (anchor.target && anchor.target !== '_self') return false;
    const url = new URL(anchor.href, location.href);
    if (url.origin !== location.origin) return false;
    // Do not intercept /qz-live/ standalone app route
    if (/\/qz-live(\/|$)/i.test(url.pathname) && !/\/qz-live\/index\.html$/i.test(url.pathname)) return false;
    const rootPath = new URL('./', location.href).pathname;
    if (!/\.html?$/i.test(url.pathname) && url.pathname !== rootPath) return false;
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return false;
    return true;
  }

  function syncHead(nextDoc, destination) {
    const keep = routerScript || document.querySelector('script[data-qz-spa-router]');
    // Remove old page-specific styles, keeping persistent qz-shared.css, favicon, theme-color, viewport, charset, and SPA router
    [...document.head.children].forEach(node => {
      if (node === keep) return;
      if (node.tagName === 'SCRIPT' && (node.hasAttribute('data-qz-core') || node.hasAttribute('data-qz-spa-router'))) return;
      if (node.tagName === 'LINK' && (node.getAttribute('href') || '').includes('qz-shared.css')) return;
      if (node.tagName === 'LINK' && (node.getAttribute('rel') || '').includes('icon')) return;
      if (node.tagName === 'META' && ['viewport', 'charset', 'theme-color'].some(a => node.hasAttribute(a))) return;
      if (node.tagName === 'BASE') return;
      node.remove();
    });

    [...nextDoc.head.children].forEach(node => {
      if (node.tagName === 'SCRIPT') return;
      if (node.tagName === 'BASE') return;
      if (node.tagName === 'LINK') {
        const href = node.getAttribute('href') || '';
        if (href.includes('qz-shared.css') || (node.getAttribute('rel') || '').includes('icon')) return;
        const copy = document.importNode(node, true);
        if (href) copy.href = new URL(href, destination).href;
        document.head.appendChild(copy);
      } else if (node.tagName === 'STYLE' || node.tagName === 'META' || node.tagName === 'TITLE') {
        if (node.tagName === 'META' && ['viewport', 'charset', 'theme-color'].some(a => node.hasAttribute(a))) return;
        document.head.appendChild(document.importNode(node, true));
      }
    });
    document.title = nextDoc.title || 'QZ — Think fast. Prove it.';
  }

  function copyBodyAttributes(nextBody) {
    [...document.body.attributes].forEach(attr => document.body.removeAttribute(attr.name));
    [...nextBody.attributes].forEach(attr => document.body.setAttribute(attr.name, attr.value));
  }

  const loadedScripts = new Set();

  async function runPageScripts(nextBody, destination) {
    const scripts = [...nextBody.querySelectorAll('script')];
    for (const oldScript of scripts) {
      const srcAttr = oldScript.getAttribute('src');
      const typeAttr = (oldScript.getAttribute('type') || '').toLowerCase();
      if (typeAttr === 'application/json' || typeAttr === 'application/ld+json') continue;

      if (srcAttr) {
        const resolvedSrc = new URL(srcAttr, destination).href;
        // If this exact external JS bundle was already loaded once (e.g. qz-core.js, qz-data.js, qz-engine.js), do not reload it!
        if (loadedScripts.has(resolvedSrc)) continue;
        loadedScripts.add(resolvedSrc);
        await new Promise((resolve, reject) => {
          const s = document.createElement('script');
          for (const attr of oldScript.attributes) {
            if (attr.name === 'src') s.src = resolvedSrc;
            else s.setAttribute(attr.name, attr.value);
          }
          s.addEventListener('load', resolve, { once: true });
          s.addEventListener('error', () => reject(new Error('Failed to load ' + resolvedSrc)), { once: true });
          document.body.appendChild(s);
        });
      } else {
        const rawCode = oldScript.textContent || '';
        if (!rawCode.trim()) continue;
        const s = document.createElement('script');
        if (typeAttr === 'module') {
          s.type = 'module';
          s.textContent = rawCode;
        } else {
          s.textContent = '(function(){\n' + rawCode + '\n}).call(window);';
        }
        document.body.appendChild(s);
      }
    }
  }

  // Record scripts already present on initial load
  [...document.querySelectorAll('script[src]')].forEach(s => {
    try { loadedScripts.add(new URL(s.getAttribute('src'), location.href).href); } catch (e) {}
  });

  let navigationId = 0;
  async function navigate(to, { push = true, scroll = true } = {}) {
    const destination = new URL(to, location.href);
    if (destination.origin !== location.origin) {
      location.assign(destination.href);
      return;
    }
    const id = ++navigationId;
    document.dispatchEvent(new CustomEvent('qz:before-navigate', { detail: { url: destination.href } }));
    document.documentElement.classList.add('qz-spa-loading');
    try {
      const response = await fetch(destination.href, { headers: { 'X-QZ-Navigation': 'spa' } });
      if (!response.ok) throw new Error('Page request failed');
      const html = await response.text();
      const nextDoc = new DOMParser().parseFromString(html, 'text/html');
      if (!nextDoc.body || id !== navigationId) return;
      if (push) history.pushState({ qzSpa: true }, '', destination.href);
      try { if (window.QZEngine && typeof window.QZEngine.stopActive === 'function') window.QZEngine.stopActive(); } catch (e) {}
      syncHead(nextDoc, destination);
      copyBodyAttributes(nextDoc.body);
      document.body.replaceChildren(...[...nextDoc.body.childNodes].map(node => document.importNode(node, true)));
      window.__qzIsSpaNav = true;
      try {
        await runPageScripts(document.body, destination);
      } finally {
        window.__qzIsSpaNav = false;
      }
      if (id !== navigationId) return;
      if (destination.hash) {
        requestAnimationFrame(() => {
          const el = document.getElementById(decodeURIComponent(destination.hash.slice(1)));
          if (el) el.scrollIntoView();
        });
      } else if (scroll) {
        window.scrollTo(0, 0);
      }
      document.dispatchEvent(new CustomEvent('qz:after-navigate', { detail: { url: destination.href } }));
    } catch (error) {
      console.warn('QZ SPA navigation fell back to full load.', error);
      location.assign(destination.href);
    } finally {
      if (id === navigationId) document.documentElement.classList.remove('qz-spa-loading');
    }
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    const anchor = target?.closest('a');
    if (!isInternalPageLink(anchor)) return;
    const destination = new URL(anchor.href, location.href);
    if (destination.pathname === location.pathname && destination.search === location.search && destination.hash) return;
    event.preventDefault();
    navigate(destination.href);
  });

  window.addEventListener('popstate', () => navigate(currentUrl().href, { push: false, scroll: false }));
  document.documentElement.classList.add('qz-spa-enabled');
  const style = document.createElement('style');
  style.textContent = '.qz-spa-loading body{opacity:.76;transition:opacity .1s ease}.qz-spa-enabled body{transition:opacity .1s ease}@media(prefers-reduced-motion:reduce){.qz-spa-enabled body{transition:none}}';
  document.head.appendChild(style);
})();
