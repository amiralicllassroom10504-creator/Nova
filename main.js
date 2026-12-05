
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const progress = $('.scroll-progress');
const glow = $('.cursor-glow');

let scrollTick = false;

window.addEventListener('scroll', () => {
  if (scrollTick) return;

  scrollTick = true;

  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - innerHeight;

    if (progress) {
      progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
    }

    const hero = $('.hero');

    if (hero) {
      const p = Math.min(scrollY / Math.max(hero.offsetHeight, 1), 1);
      const visual = $('.hero-visual');
      const copy = $('.hero-copy');

      if (visual) {
        visual.style.transform =
          `translateY(calc(-47% + ${p * 95}px)) scale(${1 - p * .12})`;
        visual.style.opacity = String(1 - p * .55);
      }

      if (copy) {
        copy.style.transform = `translateY(${p * 55}px)`;
      }
    }

    scrollTick = false;
  });
}, { passive: true });

window.addEventListener('pointermove', e => {
  if (glow && matchMedia('(pointer:fine)').matches) {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  }
});

// Reveal animations
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: .12 });

$$('.reveal').forEach(el => observer.observe(el));

// Theme switch
const themeToggle = $('#themeToggle');
const savedTheme = localStorage.getItem('neura-theme');

if (savedTheme === 'light') {
  document.body.classList.add('light');
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light');

    localStorage.setItem(
      'neura-theme',
      document.body.classList.contains('light') ? 'light' : 'dark'
    );
  });
}

// Mobile menu
const menuToggle = $('#menuToggle');

if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    $('.main-nav')?.classList.toggle('open');
  });
}

$$('.main-nav a').forEach(a => {
  a.addEventListener('click', () => {
    $('.main-nav')?.classList.remove('open');
  });
});

// AI News RSS feeds
const feeds = [
  {
    name: 'OpenAI',
    url: 'https://openai.com/news/rss.xml',
    category: 'models'
  },
  {
    name: 'Google DeepMind',
    url: 'https://deepmind.google/blog/rss.xml',
    category: 'research'
  },
  {
    name: 'Hugging Face',
    url: 'https://huggingface.co/blog/feed.xml',
    category: 'models'
  },
  {
    name: 'NVIDIA',
    url: 'https://blogs.nvidia.com/feed/',
    category: 'industry'
  },
  {
    name: 'Google AI',
    url: 'https://blog.google/technology/ai/rss/',
    category: 'industry'
  },
  {
    name: 'arXiv AI',
    url: 'https://rss.arxiv.org/rss/cs.AI',
    category: 'research'
  }
];

const fallbackStories = [
  {
    title: 'OpenAI — explore the latest research and product announcements',
    description: 'Updates from the team building and researching advanced AI systems.',
    link: 'https://openai.com/news/',
    source: 'OpenAI',
    category: 'models',
    date: new Date()
  },
  {
    title: 'Google DeepMind — discoveries at the frontier of AI',
    description: 'Research, science and model updates from Google DeepMind.',
    link: 'https://deepmind.google/discover/blog/',
    source: 'Google DeepMind',
    category: 'research',
    date: new Date()
  },
  {
    title: 'Hugging Face — open models, tools and community research',
    description: 'Explore the open-source ecosystem shaping machine learning.',
    link: 'https://huggingface.co/blog',
    source: 'Hugging Face',
    category: 'models',
    date: new Date()
  },
  {
    title: 'NVIDIA — the infrastructure behind accelerated computing',
    description: 'News on AI infrastructure, computing and developer platforms.',
    link: 'https://blogs.nvidia.com/',
    source: 'NVIDIA',
    category: 'industry',
    date: new Date()
  },
  {
    title: 'Google AI — product updates and applied artificial intelligence',
    description: 'The latest AI announcements and applications from Google.',
    link: 'https://blog.google/technology/ai/',
    source: 'Google AI',
    category: 'industry',
    date: new Date()
  },
  {
    title: 'arXiv — new research in artificial intelligence',
    description: 'Browse recent academic papers and emerging research directions.',
    link: 'https://arxiv.org/list/cs.AI/recent',
    source: 'arXiv',
    category: 'research',
    date: new Date()
  }
];

let allStories = [];
let activeFilter = 'all';

// Security helpers
const escapeHTML = value =>
  String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

function cleanText(html = '') {
  const doc = new DOMParser().parseFromString(html, 'text/html');

  return (doc.body.textContent || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 190);
}

function formatDate(date) {
  const d = new Date(date);

  if (Number.isNaN(d.getTime())) return 'LATEST';

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(d);
}

// Render news cards
function renderNews() {
  const search = $('#newsSearch');
  const grid = $('#newsGrid');

  if (!grid) return;

  const query = search?.value.trim().toLowerCase() || '';

  const filtered = allStories.filter(item =>
    (activeFilter === 'all' || item.category === activeFilter) &&
    `${item.title} ${item.description} ${item.source}`
      .toLowerCase()
      .includes(query)
  );

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="loading-card">
        <p>No matching signals. Try another search.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.slice(0, 18).map(item => {
    const saved = (
      JSON.parse(localStorage.getItem('neura-saved') || '[]')
    ).includes(item.link);

    return `
      <article class="news-card">

        <div class="news-card-top">
          <span class="news-category">
            ${escapeHTML(item.category.toUpperCase())}
            /
            ${escapeHTML(item.source)}
          </span>

          <button
            class="save-btn ${saved ? 'saved' : ''}"
            data-save="${escapeHTML(item.link)}"
            aria-label="Save article"
          >
            ${saved ? '♥' : '♡'}
          </button>
        </div>

        <h3>${escapeHTML(item.title)}</h3>

        <p>
          ${escapeHTML(
            item.description ||
            'Open the original publication for the full story and details.'
          )}
        </p>

        <div class="news-card-bottom">
          <span>${formatDate(item.date)}</span>

          <a
            href="${escapeHTML(item.link)}"
            target="_blank"
            rel="noopener"
          >
            Read story ↗
          </a>
        </div>

      </article>
    `;
  }).join('');

  $$('[data-save]', grid).forEach(btn => {
    btn.addEventListener('click', () => {
      const saved = JSON.parse(
        localStorage.getItem('neura-saved') || '[]'
      );

      const url = btn.dataset.save;

      const next = saved.includes(url)
        ? saved.filter(x => x !== url)
        : [...saved, url];

      localStorage.setItem('neura-saved', JSON.stringify(next));

      btn.classList.toggle('saved', next.includes(url));
      btn.textContent = next.includes(url) ? '♥' : '♡';
    });
  });
}

// Load live news
async function loadFeed() {
  const status = $('#feedStatus');
  const grid = $('#newsGrid');

  if (!status || !grid) return;

  status.innerHTML = `
    <span class="status-pulse"></span>
    Connecting to the AI news stream…
  `;

  grid.innerHTML = `
    <div class="loading-card">
      <span class="loader"></span>
      <p>Gathering the latest signals…</p>
    </div>
  `;

  const requests = feeds.map(async feed => {
    const endpoint =
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`;

    const response = await fetch(endpoint, {
      signal: AbortSignal.timeout(9000)
    });

    if (!response.ok) {
      throw new Error('Feed unavailable');
    }

    const json = await response.json();

    if (json.status !== 'ok') {
      throw new Error('Feed parse failed');
    }

    return (json.items || []).slice(0, 8).map(item => ({
      title: cleanText(item.title),
      description: cleanText(item.description || item.content),
      link: item.link,
      source: feed.name,
      category: feed.category,
      date: item.pubDate
    })).filter(item => item.title && item.link);
  });

  const results = await Promise.allSettled(requests);

  const live = results
    .filter(r => r.status === 'fulfilled')
    .flatMap(r => r.value);

  const unique = [
    ...new Map(live.map(x => [x.link, x])).values()
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  allStories = unique.length ? unique : fallbackStories;

  renderNews();

  const liveCount = results.filter(
    r => r.status === 'fulfilled'
  ).length;

  status.innerHTML = liveCount
    ? `<span class="status-pulse"></span>
       ${liveCount} LIVE SOURCES CONNECTED ·
       ${allStories.length} STORIES FOUND`
    : `<span class="status-pulse"></span>
       LIVE FEED IS UNAVAILABLE RIGHT NOW ·
       SHOWING SOURCE SHORTCUTS`;

  const lastUpdated = $('#lastUpdated');

  if (lastUpdated) {
    lastUpdated.textContent =
      `UPDATED ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      })}`;
  }
}

// News filters
$$('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.filter-btn').forEach(b =>
      b.classList.remove('active')
    );

    btn.classList.add('active');

    activeFilter = btn.dataset.filter;

    renderNews();
  });
});

// Search
$('#newsSearch')?.addEventListener('input', renderNews);

// Refresh
$('#refreshNews')?.addEventListener('click', loadFeed);

// Initial loading
loadFeed();

// Automatic refresh every 15 minutes
setInterval(loadFeed, 15 * 60 * 1000);

// Newsletter
$('#newsletterForm')?.addEventListener('submit', e => {
  e.preventDefault();

  const email = $('#emailInput')?.value.trim();

  if (!email) return;

  $('#newsletterMessage').textContent =
    'Thanks for your interest — newsletter signup needs an email service connection.';

  $('#emailInput').value = '';
});

// Ambient particles
const ambient = document.createElement('div');

ambient.className = 'ambient-field';
ambient.setAttribute('aria-hidden', 'true');

for (let i = 0; i < 34; i++) {
  const particle = document.createElement('i');

  particle.className = 'ambient-particle';

  particle.style.left = `${(i * 37.7) % 100}%`;
  particle.style.top = `${(i * 61.3) % 100}%`;

  particle.style.setProperty(
    '--particle-opacity',
    `${.12 + (i % 5) * .09}`
  );

  particle.style.setProperty(
    '--particle-duration',
    `${13 + (i % 9) * 2}s`
  );

  particle.style.setProperty(
    '--particle-delay',
    `${-(i % 13)}s`
  );

  particle.style.setProperty(
    '--particle-x',
    `${(i % 2 ? 1 : -1) * (12 + (i % 6) * 9)}px`
  );

  particle.style.setProperty(
    '--particle-y',
    `${-18 - (i % 7) * 10}px`
  );

  ambient.appendChild(particle);
}

document.body.prepend(ambient);

// Scroll atmosphere
let atmosphereTick = false;

const updateAtmosphere = () => {
  if (atmosphereTick) return;

  atmosphereTick = true;

  requestAnimationFrame(() => {
    const max = Math.max(
      1,
      document.documentElement.scrollHeight - innerHeight
    );

    const progressValue = Math.min(
      1,
      Math.max(0, scrollY / max)
    );

    document.body.style.setProperty(
      '--scene-progress',
      progressValue.toFixed(3)
    );

    const hue = 255 - Math.round(progressValue * 42);

    document.body.style.setProperty(
      '--scene-tint',
      `hsla(${hue}, 90%, 68%, .045)`
    );

    atmosphereTick = false;
  });
};

window.addEventListener(
  'scroll',
  updateAtmosphere,
  { passive: true }
);

updateAtmosphere();

// 3D card interaction
const reduceMotion = matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

if (
  matchMedia('(pointer:fine)').matches &&
  !reduceMotion
) {
  $$('.news-card, .lab-card, .feature-card').forEach(card => {

    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;

      const tiltY = (x - .5) * 5;
      const tiltX = (.5 - y) * 5;

      card.style.transform = `
        perspective(900px)
        rotateX(${tiltX}deg)
        rotateY(${tiltY}deg)
        translateY(-4px)
      `;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });

  });

  // Magnetic buttons
  $$('.primary-btn, .header-cta, .outline-btn').forEach(button => {

    button.addEventListener('pointermove', event => {
      const rect = button.getBoundingClientRect();

      const dx =
        (event.clientX - rect.left - rect.width / 2) * .07;

      const dy =
        (event.clientY - rect.top - rect.height / 2) * .10;

      button.style.translate = `${dx}px ${dy}px`;
    });

    button.addEventListener('pointerleave', () => {
      button.style.translate = '';
    });

  });
}
