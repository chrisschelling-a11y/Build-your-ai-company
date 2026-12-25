/* Build Your AI Company — cookie consent.
   Mirrors the live site's CookieBanner behavior: localStorage key "byaic_consent_v1",
   Google Consent Mode v2 updates via gtag(), a first-visit banner (Manage / Reject All /
   Accept All), a preferences panel, a footer "Cookie Settings" re-opener, and the CCPA
   "Do Not Sell or Share My Personal Information" opt-out. */
(function () {
  var KEY = 'byaic_consent_v1';
  var VERSION = '1.0';

  function applyUpdate(state) {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: state.analytics ? 'granted' : 'denied',
        ad_storage: state.advertising ? 'granted' : 'denied',
        ad_user_data: state.advertising ? 'granted' : 'denied',
        ad_personalization: state.advertising ? 'granted' : 'denied'
      });
    }
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (typeof parsed.analytics !== 'boolean' || typeof parsed.advertising !== 'boolean') return null;
      return parsed;
    } catch (e) { return null; }
  }
  function save(state) {
    var record = {
      version: VERSION,
      necessary: true,
      analytics: !!state.analytics,
      advertising: !!state.advertising,
      updated: new Date().toISOString()
    };
    try { localStorage.setItem(KEY, JSON.stringify(record)); } catch (e) {}
    applyUpdate(record);
    return record;
  }

  var bannerEl = null;
  var overlayEl = null;

  function hideBanner() { if (bannerEl) { bannerEl.remove(); bannerEl = null; } }
  function hidePanel() { if (overlayEl) { overlayEl.remove(); overlayEl = null; } }

  function showBanner() {
    if (bannerEl || load()) return;
    bannerEl = document.createElement('div');
    bannerEl.id = 'byac-consent-banner';
    bannerEl.setAttribute('role', 'region');
    bannerEl.setAttribute('aria-label', 'Cookie consent');
    bannerEl.innerHTML =
      '<div class="byac-banner-in">' +
      '<p>We use cookies to serve ads, analyze traffic, and improve your experience. By clicking <strong>Accept All</strong>, you consent to our use of cookies. <a href="/privacy/#cookies-and-tracking">Learn more</a></p>' +
      '<div class="byac-banner-btns">' +
      '<button type="button" class="byac-btn byac-btn-ghost" data-byac="manage">Manage</button>' +
      '<button type="button" class="byac-btn byac-btn-ghost" data-byac="reject">Reject All</button>' +
      '<button type="button" class="byac-btn byac-btn-accept" data-byac="accept">Accept All</button>' +
      '</div></div>';
    document.body.appendChild(bannerEl);
    bannerEl.querySelector('[data-byac="accept"]').addEventListener('click', function () {
      save({ analytics: true, advertising: true }); hideBanner();
    });
    bannerEl.querySelector('[data-byac="reject"]').addEventListener('click', function () {
      save({ analytics: false, advertising: false }); hideBanner();
    });
    bannerEl.querySelector('[data-byac="manage"]').addEventListener('click', function () {
      hideBanner(); openPanel(true);
    });
  }

  function openPanel(fromBanner) {
    hidePanel();
    var current = load() || { analytics: false, advertising: false };
    overlayEl = document.createElement('div');
    overlayEl.id = 'byac-consent-overlay';
    overlayEl.innerHTML =
      '<div id="byac-consent-panel" role="dialog" aria-modal="true" aria-label="Cookie preferences">' +
      '<div class="byac-panel-head"><h2>Cookie Preferences</h2>' +
      '<p class="byac-panel-sub">Choose which cookies we can use. Necessary cookies are always on — the site cannot function without them.</p></div>' +
      '<div class="byac-cat"><div><h3>Necessary</h3><p>Site functionality, security, session management. Always active.</p></div>' +
      '<input type="checkbox" checked disabled aria-label="Necessary cookies (always active)"></div>' +
      '<div class="byac-cat"><div><h3>Analytics</h3><p>Traffic analysis and page performance, so we can see what is working.</p></div>' +
      '<input type="checkbox" id="byac-cat-analytics" aria-label="Analytics cookies"></div>' +
      '<div class="byac-cat"><div><h3>Advertising</h3><p>Google AdSense personalized ad serving and conversion tracking.</p></div>' +
      '<input type="checkbox" id="byac-cat-advertising" aria-label="Advertising cookies"></div>' +
      '<div class="byac-ccpa">California residents: <button type="button" data-byac="donotsell">Do Not Sell or Share My Personal Information</button></div>' +
      '<div class="byac-panel-actions">' +
      '<button type="button" class="byac-btn byac-btn-save" data-byac="save">Save Preferences</button>' +
      '<button type="button" class="byac-btn byac-btn-cancel" data-byac="cancel">Cancel</button>' +
      '</div></div>';
    document.body.appendChild(overlayEl);
    overlayEl.querySelector('#byac-cat-analytics').checked = !!current.analytics;
    overlayEl.querySelector('#byac-cat-advertising').checked = !!current.advertising;
    overlayEl.querySelector('[data-byac="save"]').addEventListener('click', function () {
      save({
        analytics: overlayEl.querySelector('#byac-cat-analytics').checked,
        advertising: overlayEl.querySelector('#byac-cat-advertising').checked
      });
      hidePanel();
    });
    overlayEl.querySelector('[data-byac="donotsell"]').addEventListener('click', function () {
      save({
        analytics: overlayEl.querySelector('#byac-cat-analytics').checked,
        advertising: false
      });
      hidePanel();
    });
    function cancel() {
      hidePanel();
      if (fromBanner && !load()) showBanner();
    }
    overlayEl.querySelector('[data-byac="cancel"]').addEventListener('click', cancel);
    overlayEl.addEventListener('click', function (e) { if (e.target === overlayEl) cancel(); });
    document.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape' && overlayEl) { document.removeEventListener('keydown', esc); cancel(); }
    });
  }

  function optOutSale(button) {
    var current = load() || { analytics: false, advertising: false };
    save({ analytics: current.analytics, advertising: false });
    if (button) {
      var original = button.textContent;
      button.textContent = 'Opt-out saved';
      setTimeout(function () { button.textContent = original; }, 2500);
    }
  }

  document.addEventListener('click', function (e) {
    var settingsBtn = e.target.closest('[data-consent-settings]');
    if (settingsBtn) { hideBanner(); openPanel(false); return; }
    var dnsBtn = e.target.closest('[data-consent-donotsell]');
    if (dnsBtn) { optOutSale(dnsBtn); }
  });

  function init() {
    var stored = load();
    if (stored) { applyUpdate(stored); } else { showBanner(); }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
