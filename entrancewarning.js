(() => {
  const STORAGE_ALERT_KEY = "sovva_entrance_alert";
  const STORAGE_DISMISSED_KEY = "sovva_entrance_dismissed";
  const STYLE_ID = "sovva-entrance-warning-styles";

  function ensureInterFont() {
    if (!document.querySelector('link[href*="fonts.googleapis.com/css2?family=Inter"]')) {
      const pre1 = document.createElement("link");
      pre1.rel = "preconnect";
      pre1.href = "https://fonts.googleapis.com";

      const pre2 = document.createElement("link");
      pre2.rel = "preconnect";
      pre2.href = "https://fonts.gstatic.com";
      pre2.crossOrigin = "anonymous";

      const fontLink = document.createElement("link");
      fontLink.rel = "stylesheet";
      fontLink.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap";

      document.head.append(pre1, pre2, fontLink);
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .sovva-ew-backdrop {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
        background: rgba(5, 7, 12, 0.78);
        backdrop-filter: blur(6px);
        font-family: "Inter", system-ui, -apple-system, sans-serif;
        color: #f1f5f9;
        opacity: 0;
        transition: opacity 0.2s ease;
      }

      .sovva-ew-backdrop.is-open {
        opacity: 1;
      }

      .sovva-ew-modal {
        width: 100%;
        max-width: 410px;
        background: #131720;
        border: 1px solid #252c3d;
        border-radius: 18px;
        padding: 22px;
        box-shadow: 0 22px 60px rgba(0, 0, 0, 0.6);
        transform: translateY(10px) scale(0.98);
        transition: transform 0.2s ease;
      }

      .sovva-ew-backdrop.is-open .sovva-ew-modal {
        transform: translateY(0) scale(1);
      }

      .sovva-ew-badge {
        display: inline-block;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: #fbbf24;
        background: rgba(245, 158, 11, 0.14);
        border: 1px solid rgba(245, 158, 11, 0.32);
        padding: 4px 10px;
        border-radius: 999px;
        margin-bottom: 12px;
      }

      .sovva-ew-badge.is-ok {
        color: #4ade80;
        background: rgba(34, 197, 94, 0.14);
        border-color: rgba(34, 197, 94, 0.32);
      }

      .sovva-ew-title {
        margin: 0 0 14px;
        font-size: 18px;
        line-height: 1.35;
        font-weight: 700;
        color: #f8fafc;
      }

      .sovva-ew-list {
        list-style: none;
        margin: 0 0 16px;
        padding: 14px;
        background: #191f2b;
        border: 1px solid #252c3d;
        border-radius: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        font-size: 13px;
        line-height: 1.45;
        color: #e2e8f0;
      }

      .sovva-ew-list li {
        position: relative;
        padding-left: 14px;
      }

      .sovva-ew-list li::before {
        content: "•";
        position: absolute;
        left: 0;
        top: 0;
        color: #818cf8;
        font-weight: 700;
      }

      .sovva-ew-note {
        color: #94a3b8;
        font-size: 12px;
      }

      .sovva-ew-text {
        margin: 0 0 18px;
        font-size: 13.5px;
        line-height: 1.5;
        color: #cbd5e1;
      }

      .sovva-ew-actions {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .sovva-ew-btn {
        width: 100%;
        height: 44px;
        border: none;
        border-radius: 12px;
        font-family: inherit;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s ease, opacity 0.15s ease;
      }

      .sovva-ew-btn-danger {
        background: #ef4444;
        color: #ffffff;
      }

      .sovva-ew-btn-danger:hover {
        background: #dc2626;
      }

      .sovva-ew-btn-secondary {
        background: #1e2536;
        color: #e2e8f0;
        border: 1px solid #2d374d;
      }

      .sovva-ew-btn-secondary:hover {
        background: #263046;
      }

      .sovva-ew-btn-primary {
        background: #6366f1;
        color: #ffffff;
      }

      .sovva-ew-btn-primary:hover {
        background: #4f46e5;
      }
    `;
    document.head.appendChild(style);
  }

  function formatRelativeTime(timestamp) {
    const diffSec = Math.max(0, Math.floor((Date.now() - Number(timestamp || Date.now())) / 1000));
    if (diffSec < 45) return "только что";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} мин назад`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours} ч назад`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} дн назад`;
  }

  async function detectDeviceInfo() {
    const ua = navigator.userAgent || "";
    let os = "Другая ОС";
    let model = "";

    if (/android/i.test(ua)) {
      os = "Android";
      const match = ua.match(/Android[^;)]*;\s*([^;)]+?)\s*(?:Build\/|\))/i);
      if (match && match[1]) {
        model = match[1].trim();
      }
    } else if (/iphone|ipad|ipod/i.test(ua)) {
      os = "iOS";
      if (/ipad/i.test(ua)) model = "iPad";
      else if (/iphone/i.test(ua)) model = "iPhone";
      else model = "iPod";
    } else if (/windows/i.test(ua)) {
      os = "Windows";
    } else if (/mac os x|macintosh/i.test(ua)) {
      os = "macOS";
    } else if (/linux/i.test(ua)) {
      os = "Linux";
    }

    if (navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === "function") {
      try {
        const high = await navigator.userAgentData.getHighEntropyValues(["model", "platform"]);
        if (high.platform) {
          if (/android/i.test(high.platform)) os = "Android";
          else if (/ios/i.test(high.platform)) os = "iOS";
        }
        if (high.model) {
          model = high.model.trim();
        }
      } catch (_) {}
    }

    if (!model) {
      model = "модель не определена";
    }

    return `${os}(${model})`;
  }

  async function detectNetworkInfo() {
    try {
      const res = await fetch("https://ipwho.is/", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data && data.success !== false && data.ip) {
          const regionParts = [data.city, data.region, data.country].filter(Boolean);
          return {
            ip: data.ip,
            region: regionParts.length ? regionParts.join(", ") : "Регион не определён"
          };
        }
      }
    } catch (_) {}

    try {
      const res2 = await fetch("https://ipapi.co/json/", { cache: "no-store" });
      if (res2.ok) {
        const data2 = await res2.json();
        if (data2 && data2.ip) {
          const regionParts = [data2.city, data2.region, data2.country_name].filter(Boolean);
          return {
            ip: data2.ip,
            region: regionParts.length ? regionParts.join(", ") : "Регион не определён"
          };
        }
      }
    } catch (_) {}

    return {
      ip: "Не удалось определить",
      region: "Регион не определён"
    };
  }

  function closeModal(backdrop) {
    if (!backdrop) return;
    backdrop.classList.remove("is-open");
    setTimeout(() => {
      backdrop.remove();
    }, 200);
  }

  function showSessionEndedModal() {
    ensureInterFont();
    injectStyles();

    const backdrop = document.createElement("div");
    backdrop.className = "sovva-ew-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    backdrop.innerHTML = `
      <div class="sovva-ew-modal">
        <span class="sovva-ew-badge is-ok">Sovva • Безопасность</span>
        <h2 class="sovva-ew-title">Сенас успешно завершен</h2>
        <p class="sovva-ew-text">Для вашей ебзопасности аккаунт советум сменить/поставить пароль</p>
        <div class="sovva-ew-actions">
          <button type="button" class="sovva-ew-btn sovva-ew-btn-primary" id="sovvaEwOkBtn">ОК</button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);
    requestAnimationFrame(() => backdrop.classList.add("is-open"));

    backdrop.querySelector("#sovvaEwOkBtn").addEventListener("click", () => {
      window.dispatchEvent(new CustomEvent("sovva:session-ended-ack"));
      closeModal(backdrop);
    });
  }

  async function showEntranceWarning(loginTimestamp = Date.now()) {
    ensureInterFont();
    injectStyles();

    const existing = document.querySelector(".sovva-ew-backdrop");
    if (existing) existing.remove();

    const [deviceLabel, netInfo] = await Promise.all([
      detectDeviceInfo(),
      detectNetworkInfo()
    ]);

    const backdrop = document.createElement("div");
    backdrop.className = "sovva-ew-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    const relTime = formatRelativeTime(loginTimestamp);

    backdrop.innerHTML = `
      <div class="sovva-ew-modal">
        <span class="sovva-ew-badge">Sovva • Вход в аккаунт</span>
        <h2 class="sovva-ew-title" id="sovvaEwRelTitle">Был выполнен прлозрительный вход ${relTime}</h2>
        <ul class="sovva-ew-list">
          <li>${deviceLabel}</li>
          <li>IP:${netInfo.ip}<span class="sovva-ew-note">(Из-за VPN данные могут быть неточным</span></li>
          <li>Регион:${netInfo.region}</li>
        </ul>
        <p class="sovva-ew-text">Если это были не вы, немедленно завершите сеанс</p>
        <div class="sovva-ew-actions">
          <button type="button" class="sovva-ew-btn sovva-ew-btn-danger" id="sovvaEwEndBtn">Завершить сеанс</button>
          <button type="button" class="sovva-ew-btn sovva-ew-btn-secondary" id="sovvaEwKeepBtn">Это был я</button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);
    requestAnimationFrame(() => backdrop.classList.add("is-open"));

    const timer = setInterval(() => {
      const titleEl = backdrop.querySelector("#sovvaEwRelTitle");
      if (!titleEl || !document.body.contains(backdrop)) {
        clearInterval(timer);
        return;
      }
      titleEl.textContent = `Был выполнен прлозрительный вход ${formatRelativeTime(loginTimestamp)}`;
    }, 15000);

    backdrop.querySelector("#sovvaEwEndBtn").addEventListener("click", () => {
      clearInterval(timer);
      try {
        localStorage.removeItem(STORAGE_ALERT_KEY);
        localStorage.setItem(STORAGE_DISMISSED_KEY, "1");
      } catch (_) {}

      window.dispatchEvent(new CustomEvent("sovva:session-terminated", {
        detail: { device: deviceLabel, ip: netInfo.ip, region: netInfo.region }
      }));

      closeModal(backdrop);
      setTimeout(() => {
        showSessionEndedModal();
      }, 210);
    });

    backdrop.querySelector("#sovvaEwKeepBtn").addEventListener("click", () => {
      clearInterval(timer);
      try {
        localStorage.removeItem(STORAGE_ALERT_KEY);
        localStorage.setItem(STORAGE_DISMISSED_KEY, "1");
      } catch (_) {}
      closeModal(backdrop);
    });
  }

  function checkPendingEntranceAlert() {
    let rawAlert = null;
    let captchaVerified = false;
    let alreadyDismissed = false;

    try {
      rawAlert = localStorage.getItem(STORAGE_ALERT_KEY);
      captchaVerified = localStorage.getItem("sovva_captcha_verified") === "true";
      alreadyDismissed = localStorage.getItem(STORAGE_DISMISSED_KEY) === "1";
    } catch (_) {}

    if (alreadyDismissed) return;

    if (rawAlert) {
      try {
        const parsed = JSON.parse(rawAlert);
        if (parsed && parsed.pending) {
          showEntranceWarning(parsed.timestamp || Date.now());
          return;
        }
      } catch (_) {}
    }

    if (captchaVerified) {
      showEntranceWarning(Date.now());
    }
  }

  // Публичный метод на случай ручного вызова из sovva.html
  window.SovvaEntranceWarning = {
    trigger: (timestamp) => showEntranceWarning(timestamp || Date.now()),
    showEnded: () => showSessionEndedModal()
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", checkPendingEntranceAlert);
  } else {
    checkPendingEntranceAlert();
  }
})();
        
