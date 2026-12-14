// =========================================================
// 1. THEME CONTROLLER (DARK / LIGHT MODE WITH MEMORY)
// =========================================================
const themeBtn = document.getElementById('theme-toggle');

if (localStorage.getItem('theme') === 'dark') {
  document.documentElement.classList.add('dark');
  if (themeBtn) themeBtn.textContent = 'Light Mode';
}

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeBtn.textContent = isDark ? 'Light Mode' : 'Dark Mode';
  });
}

// =========================================================
// 2. INTERACTIVE GRAPHIC BACKGROUND (MOUSE-REACTIVE CANVAS)
// =========================================================
(function initInteractiveCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let particles = [];
  const mouse = { x: null, y: null, radius: 150 };

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const count = Math.min(Math.floor((width * height) / 16000), 75);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      r: Math.random() * 2 + 1.2
    }));
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    const isDark = document.documentElement.classList.contains('dark');
    const dotColor = isDark ? 'rgba(96, 165, 250, 0.45)' : 'rgba(14, 116, 144, 0.35)';
    const lineColor = isDark ? 'rgba(96, 165, 250, 0.12)' : 'rgba(14, 116, 144, 0.12)';
    const activeLine = isDark ? 'rgba(251, 191, 36, 0.28)' : 'rgba(2, 132, 199, 0.28)';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = lineColor;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      if (mouse.x !== null) {
        const mDist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (mDist < mouse.radius) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = activeLine;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize);
  resize();
  animate();
})();

// =========================================================
// 3. ZERO-HARDCODING CMS LOADER (content.json)
// =========================================================
async function loadContentJSON() {
  try {
    const res = await fetch('content.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const data = await res.json();

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.textContent = val;
    };

    setText('cms-eyebrow', data.eyebrow);
    setText('cms-name', data.name);
    setText('cms-headline', data.headline);
    setText('cms-bio', data.bio);

    const portraitEl = document.getElementById('cms-portrait');
    if (portraitEl && data.portrait) portraitEl.src = data.portrait;

    const emailEl = document.getElementById('cms-email');
    if (emailEl && data.email) emailEl.href = `mailto:${data.email}`;

    if (data.featuredQuote) {
      setText('cms-quote', `“${data.featuredQuote}”`);
    }

    // Safely render social links (strictly http/https only)
    const socialWrap = document.getElementById('cms-socials');
    if (socialWrap && Array.isArray(data.socials)) {
      socialWrap.replaceChildren();
      data.socials.forEach((s) => {
        if (typeof s.url === 'string' && /^https?:\/\//i.test(s.url)) {
          const a = document.createElement('a');
          a.href = s.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = s.label;
          a.className = 'px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 hover:border-sky-600 text-sm font-medium transition';
          socialWrap.appendChild(a);
        }
      });
    }

    // Safely render highlights via DOM nodes (XSS-proof)
    const grid = document.getElementById('cms-highlights');
    if (grid && Array.isArray(data.highlights)) {
      grid.replaceChildren();
      data.highlights.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'p-6 rounded-2xl bg-white/80 dark:bg-slate-900/80 glass-card border border-slate-200 dark:border-slate-800 shadow-sm hover:border-sky-500/60 transition';

        const tag = document.createElement('div');
        tag.className = 'text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 mb-1.5';
        tag.textContent = item.tag || '';

        const title = document.createElement('h3');
        title.className = 'text-lg font-bold mb-2';
        title.textContent = item.title || '';

        const detail = document.createElement('p');
        detail.className = 'text-sm text-slate-600 dark:text-slate-400 leading-relaxed';
        detail.textContent = item.detail || '';

        card.append(tag, title, detail);
        grid.appendChild(card);
      });
    }
  } catch (err) {
    console.warn('Using fallback HTML content.');
  }
}

// =========================================================
// 4. COPY QUOTE INTERACTION
// =========================================================
const copyBtn = document.getElementById('copy-quote-btn');
if (copyBtn) {
  copyBtn.addEventListener('click', function () {
    const quoteEl = document.getElementById('cms-quote');
    if (!quoteEl) return;
    navigator.clipboard.writeText(`${quoteEl.textContent} — Mark Justine G. Catamin`);
    this.textContent = 'Copied!';
    setTimeout(() => {
      this.textContent = 'Copy Quote';
    }, 2000);
  });
}

// =========================================================
// 5. LIVE API #1: OPEN-METEO WEATHER & ILOILO TIME
// =========================================================
async function loadTelemetry() {
  const el = document.getElementById('live-telemetry');
  if (!el) return;
  try {
    // Coordinates for Iloilo City, Philippines (10.7202° N, 122.5621° E)
    const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=10.7202&longitude=122.5621&current_weather=true');
    if (!res.ok) throw new Error('Weather API failed');
    const data = await res.json();
    const temp = Math.round(data.current_weather.temperature);
    const time = new Date().toLocaleTimeString('en-PH', {
      timeZone: 'Asia/Manila',
      hour: '2-digit',
      minute: '2-digit'
    });
    el.textContent = `Iloilo City, PH • ${time} PHT • ${temp}°C Live`;
  } catch {
    el.textContent = 'Iloilo City, Philippines';
  }
}

// =========================================================
// 6. LIVE API #2: GITHUB ISSUES CMS & CREATOR STATS
// =========================================================
async function loadGitHubLive() {
  const user = 'markjustinecatamin-star';
  const repo = 'markjustinecatamin-star.github.io';
  const container = document.getElementById('live-dispatches');
  if (!container) return;

  // Live creator repository & follower stats
  try {
    const uRes = await fetch(`https://api.github.com/users/${user}`);
    if (uRes.ok) {
      const uData = await uRes.json();
      const statsList = document.getElementById('api-stats-list');
      if (statsList) {
        const li = document.createElement('li');
        li.textContent = `• GitHub Public Repos: ${uData.public_repos} • Followers: ${uData.followers}`;
        statsList.appendChild(li);
      }
    }
  } catch {}

  // Author-locked GitHub Issues CMS
  try {
    const res = await fetch(`https://api.github.com/repos/${user}/${repo}/issues?creator=${user}&state=open`);
    if (!res.ok) throw new Error('GitHub Issues API failed');
    const issues = await res.json();
    container.replaceChildren();

    if (Array.isArray(issues) && issues.length > 0) {
      issues.forEach((issue) => {
        if (issue.user && issue.user.login === user) {
          const article = document.createElement('article');
          article.className = 'p-6 rounded-2xl bg-white/80 dark:bg-slate-900/80 glass-card border border-slate-200 dark:border-slate-800 shadow-sm';

          const meta = document.createElement('div');
          meta.className = 'text-xs font-medium text-sky-700 dark:text-sky-400 mb-1.5';
          const dateStr = new Date(issue.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          });
          const label = Array.isArray(issue.labels) && issue.labels.length > 0 ? issue.labels[0].name : 'Dispatch';
          meta.textContent = `${dateStr} • ${label}`;

          const h3 = document.createElement('h3');
          h3.className = 'font-serif text-xl font-bold mb-2';
          h3.textContent = issue.title;

          const p = document.createElement('p');
          p.className = 'text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line';
          p.textContent = issue.body || '';

          article.append(meta, h3, p);
          container.appendChild(article);
        }
      });
    } else {
      const fallback = document.createElement('article');
      fallback.className = 'p-6 rounded-2xl bg-white/80 dark:bg-slate-900/80 glass-card border border-slate-200 dark:border-slate-800 shadow-sm';

      const meta = document.createElement('div');
      meta.className = 'text-xs font-medium text-sky-700 dark:text-sky-400 mb-1.5';
      meta.textContent = 'Pinned Philosophy • 2026';

      const h3 = document.createElement('h3');
      h3.className = 'font-serif text-xl font-bold mb-2';
      h3.textContent = 'On Wisdom and Responsibility';

      const p = document.createElement('p');
      p.className = 'text-sm text-slate-600 dark:text-slate-400';
      p.textContent = '“Much is given to him who seeks wisdom; much is required of him who bears it.” — Mark Justine G. Catamin';

      fallback.append(meta, h3, p);
      container.appendChild(fallback);
    }
  } catch {
    container.textContent = 'Unable to reach live feed right now.';
  }
}

// =========================================================
// 7. LIVE API #3: DAILY WISDOM QUOTE API
// =========================================================
async function loadDailyWisdom() {
  const textEl = document.getElementById('api-wisdom-text');
  const authEl = document.getElementById('api-wisdom-author');
  if (!textEl || !authEl) return;
  try {
    const res = await fetch('https://dummyjson.com/quotes/random');
    if (!res.ok) throw new Error('Quotes API failed');
    const data = await res.json();
    if (data && data.quote) {
      textEl.textContent = `“${data.quote}”`;
      authEl.textContent = `— ${data.author}`;
    }
  } catch {
    textEl.textContent = '“The unexamined life is not worth living.”';
    authEl.textContent = '— Socrates';
  }
}

const refreshWisdomBtn = document.getElementById('refresh-wisdom');
if (refreshWisdomBtn) {
  refreshWisdomBtn.addEventListener('click', loadDailyWisdom);
}

// =========================================================
// 8. INITIALIZE ALL MODULES
// =========================================================
loadContentJSON();
loadTelemetry();
loadGitHubLive();
loadDailyWisdom();
