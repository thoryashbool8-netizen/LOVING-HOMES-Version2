(function () {
  const root = document.documentElement;

  // ---------- Theme (DEFAULT LIGHT) ----------
  const themeBtn = document.getElementById("darkToggle");

  // اجبار البداية: Light دائماً
  root.setAttribute("data-theme", "light");
  localStorage.setItem("theme", "light");
  updateThemeUI("light");

  // الافتراضي Light، ويحفظ آخر اختيار
  const savedTheme = localStorage.getItem("theme") || "light";
  root.setAttribute("data-theme", savedTheme);

  function updateThemeUI(theme) {
    if (!themeBtn) return;
    themeBtn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    themeBtn.textContent = theme === "dark" ? "🌙" : "☀️";
    themeBtn.title = theme === "dark" ? "الوضع الداكن" : "الوضع الفاتح";
  }

  updateThemeUI(savedTheme);

  themeBtn?.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    updateThemeUI(next);
  });

  // ---------- Font size ----------
  const fontInc = document.getElementById("fontInc");
  const fontDec = document.getElementById("fontDec");

  const savedSize = parseInt(localStorage.getItem("baseSize") || "16", 10);
  root.style.setProperty("--base-size", `${savedSize}px`);

  function getSize() {
    const v = getComputedStyle(root).getPropertyValue("--base-size");
    return parseInt(v, 10) || 16;
  }

  function setSize(px) {
    const clamped = Math.max(14, Math.min(20, px));
    root.style.setProperty("--base-size", `${clamped}px`);
    localStorage.setItem("baseSize", String(clamped));
  }

  fontInc?.addEventListener("click", () => setSize(getSize() + 1));
  fontDec?.addEventListener("click", () => setSize(getSize() - 1));

  // ---------- Drawer Sidebar ----------
  const openBtn = document.querySelector("[data-drawer-open]");
  const closeBtn = document.querySelector("[data-drawer-close]");
  const drawer = document.getElementById("drawer");
  const overlay = document.getElementById("drawerOverlay");

  function openDrawer() {
    drawer?.classList.add("open");
    overlay?.classList.add("open");
    openBtn?.setAttribute("aria-expanded", "true");
  }

  function closeDrawer() {
    drawer?.classList.remove("open");
    overlay?.classList.remove("open");
    openBtn?.setAttribute("aria-expanded", "false");
    // hide translator if visible
    const gtCont = document.getElementById('google_translate_element');
    if(gtCont) gtCont.style.display = 'none';
  }

  openBtn?.addEventListener("click", openDrawer);
  closeBtn?.addEventListener("click", closeDrawer);
  overlay?.addEventListener("click", closeDrawer);

  // close drawer when any navigation link is clicked
  document.querySelectorAll('.drawer-nav a').forEach(link => {
    link.addEventListener('click', () => {
      closeDrawer();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawer();
  });

  // ---------- Scroll to top ----------
  const scrollBtn = document.getElementById('scrollTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 200) {
      scrollBtn?.classList.add('show');
    } else {
      scrollBtn?.classList.remove('show');
    }
  });
  scrollBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ---------- Translation widget inside drawer ----------
  const translateBtn = document.getElementById('translateBtn');
  const gtContainer = document.getElementById('google_translate_element');
  if(translateBtn && gtContainer){
    gtContainer.style.display = 'none';
    translateBtn.addEventListener('click', () => {
      if(gtContainer.style.display === 'none'){
        gtContainer.style.display = 'block';
        if(!window.googleTranslateLoaded){
          window.googleTranslateLoaded = true;
          const s = document.createElement('script');
          s.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
          window.googleTranslateElementInit = function(){
            new google.translate.TranslateElement({pageLanguage:'ar'}, 'google_translate_element');
          };
          document.head.appendChild(s);
        }
      } else {
        gtContainer.style.display = 'none';
      }
    });
  }

  // ---------- Read aloud (accessibility) ----------
  const readBtn = document.getElementById('readBtn');
  if(readBtn){
    readBtn.addEventListener('click', () => {
      if(speechSynthesis.speaking){
        speechSynthesis.cancel();
        readBtn.textContent = '🔊';
        return;
      }
      // collect visible text only to avoid navigation clutter
      const bodyClone = document.body.cloneNode(true);
      // remove drawer content from text if open
      bodyClone.querySelectorAll('#drawer, nav, button').forEach(n=>n.remove());
      const text = bodyClone.innerText;

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ar';
      // prefer any available Arabic voice
      const voices = speechSynthesis.getVoices();
      const arabic = voices.find(v => v.lang.startsWith('ar'));
      if(arabic) utter.voice = arabic;

      utter.onstart = () => readBtn.textContent = '⏹';
      utter.onend = () => readBtn.textContent = '🔊';
      speechSynthesis.speak(utter);
    });
  }
})();