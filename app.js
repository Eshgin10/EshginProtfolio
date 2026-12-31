// Language helpers come from i18n.js; fall back to plain English if it is missing.
const LNG = window.I18N || { lang: 'en', t: (k) => k, place: (n) => n, s: (x) => x, project: (p) => p };

document.addEventListener('DOMContentLoaded', function () {
  const burgerMenu = document.querySelector('.burger-menu');
  const navLinks = document.querySelector('.nav-links');
  const body = document.querySelector('body');

  if (burgerMenu && navLinks) {
    burgerMenu.addEventListener('click', () => {
      burgerMenu.classList.toggle('active');
      navLinks.classList.toggle('active');
      body.classList.toggle('no-scroll');
    });

    navLinks.querySelectorAll('.nav-link, .btn').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
          burgerMenu.classList.remove('active');
          navLinks.classList.remove('active');
          body.classList.remove('no-scroll');
        }
      });
    });
  }

  if (navLinks) {
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && navLinks.classList.contains('active')) {
        burgerMenu?.classList.remove('active');
        navLinks.classList.remove('active');
        body?.classList.remove('no-scroll');
      }
    });
  }
});

// Select all sections that have an ID defined
const sections = document.querySelectorAll("main > section[id]");
const navLinks = document.querySelectorAll(".nav-links .nav-link");

// IntersectionObserver options
const observerOptions = {
  root: null, // Use viewport as root
  rootMargin: "-20% 0px -30% 0px", // Trigger when section is half visible
  threshold: 0
};

const observerCallback = (entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Remove active class from all links
      navLinks.forEach(link => link.classList.remove("active"));

      // Add active class to corresponding nav link
      const activeId = entry.target.id;
      if (activeId) {
        const activeLink = document.querySelector(`.nav-link[href="#${activeId}"]`);
        if (activeLink) {
          activeLink.classList.add("active");
        }
      }
      // Special case for Home section (main)
      else if (entry.target.tagName.toLowerCase() === 'main') {
        const homeLink = document.querySelector('.nav-link[href="#"]');
        if (homeLink) {
          homeLink.classList.add("active");
        }
      }
    }
  });
};

// Create the observer
const observer = new IntersectionObserver(observerCallback, observerOptions);

// Observe all sections
sections.forEach(section => observer.observe(section));

window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    if (window.scrollY > 0) {
      navbar.classList.add('sticky');
    } else {
      navbar.classList.remove('sticky');
    }
  }
});

// Add inside document.addEventListener('DOMContentLoaded', () => { ... })
window.addEventListener('scroll', () => {
  const navLinksEl = document.querySelector('.nav-links');
  if (navLinksEl) {
    if (window.scrollY > 0) {
      navLinksEl.classList.add('sticky');
    } else {
      navLinksEl.classList.remove('sticky');
    }
  }
});

// Contact form submission & button animation are handled via Formspree initForm hooks in index.html.

// --- Chatbase Client Identification ---
async function identifyChatbaseUser() {
  try {
    const response = await fetch('/get-chatbot-token');
    if (!response.ok) return;

    const { token } = await response.json();

    // Wait for chatbase to be ready if needed, or just call it
    if (typeof window.chatbase === 'function') {
      window.chatbase('identify', { token });
    }
  } catch (error) {
    console.error("Chatbase identification failed:", error);
  }
}

// Text reveal animation observer
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.reveal-text').forEach(el => revealObserver.observe(el));

function initGallery() {
  const track = document.getElementById('gallery-track');
  if (!track) return;
  const first = ['utopia', 'axora', 'folio', 'nemesis', 'bitplay'];
  const rank = p => first.includes(p.slug) ? first.indexOf(p.slug) : first.length;
  const projects = (window.PROJECTS || [])
    .filter(p => p.group === 'gallery' || p.galleryImage || first.includes(p.slug))
    .sort((a, b) => rank(a) - rank(b));
  // Screen corners clockwise from top left, in the mockup's native pixels.
  const devices = {
    metal:    [736, 551, [152,175, 552,48, 544,337, 125,441]],
    neon:     [736, 552, [155,63, 580,143, 602,409, 158,372]],
    'red-studio': [600, 527, [134,142, 465,142, 465,330, 134,330]],
    stone:    [735, 489, [239,146, 496,146, 496,314, 239,314]],
    silver:   [736, 552, [152,78, 512,151, 512,396, 150,414]],
    meadow: [736, 479, [225,50, 529,55, 529,227, 226,219]],
    garden: [736, 552, [163,110, 566,101, 564,363, 164,345]],
    studio: [736, 499, [123,58, 611,59, 611,334, 123,334]],
    'white-laptop': [736, 551, [301,57, 582,131, 546,358, 269,273]],
    concrete: [736, 775, [126,178, 479,106, 536,345, 195,446]],
  };
  const scenes = {
    utopia: 'garden', axora: 'metal', bitplay: 'neon', folio: 'red-studio', nemesis: 'meadow', codeflow: 'silver',
    'aura-nft': 'studio', horizon: 'stone', cortex: 'neon',
    scribex: 'concrete', 'triarii-growth': 'white-laptop'
  };

  // Project a 16:10 page onto a quadrilateral, keeping the screenshot as a live DOM layer.
  function screenTransform([x0,y0, x1,y1, x2,y2, x3,y3]) {
    const dx = x0-x1+x2-x3, dy = y0-y1+y2-y3;
    const det = (x1-x2)*(y3-y2) - (x3-x2)*(y1-y2);
    const g = (dx*(y3-y2) - dy*(x3-x2)) / det;
    const h = (dy*(x1-x2) - dx*(y1-y2)) / det;
    return 'matrix3d(' + [
      (x1*(1+g)-x0)/800, (y1*(1+g)-y0)/800, 0, g/800,
      (x3*(1+h)-x0)/500, (y3*(1+h)-y0)/500, 0, h/500,
      0,0,1,0, x0,y0,0,1
    ].join(',') + ')';
  }

  const fitScenes = new ResizeObserver(entries => {
    for (const {target, contentRect} of entries) {
      const [w,h] = devices[target.dataset.scene];
      // Center the outdoor monitor in a 354px-wide crop of the original scene.
      if (target.dataset.scene === 'meadow') {
        const zoom = contentRect.width / 354;
        target.firstElementChild.style.transform = 'scale(' + zoom + ') translate(-9px, 91px)';
        continue;
      }
      const scale = Math.max(contentRect.width/w, contentRect.height/h);
      target.firstElementChild.style.transform = 'scale(' + scale + ')';
    }
  });
  const tiles = projects.map((project, index) => {
    const link = document.createElement('a');
    link.className = 'gallery-tile';
    link.href = project.live;
    link.target = '_blank';
    link.rel = 'noopener';
    link.innerHTML = '<div class="tile-preview"><img alt=""></div>' +
      '<span class="site-arrow" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg></span>';
    const img = link.querySelector('img');
    if (index >= 3) img.loading = 'lazy';
    const device = scenes[project.slug];
    if (device) {
      const preview = img.parentElement;
      const scene = document.createElement('div');
      const [width, height, corners] = devices[device];
      preview.dataset.scene = device;
      scene.className = 'device-scene';
      scene.style.width = width + 'px';
      scene.style.height = height + 'px';
      img.addEventListener('load', () => {
        scene.style.backgroundImage = 'url(/Images/devices/' + device + '.jpg)';
      }, {once: true});
      img.style.transform = screenTransform(corners);
      scene.append(img);
      preview.append(scene);
      fitScenes.observe(preview);
    }
    img.src = project.galleryImage || project.image;
    track.append(link);
    return link;
  });
  const translate = () => tiles.forEach((tile, index) => {
    const project = LNG.project(projects[index]);
    tile.title = LNG.lang === 'az' ? 'Saytı yeni vərəqdə aç' : 'View full site in a new tab';
    tile.setAttribute('aria-label', project.title + ' — ' + tile.title);
    tile.querySelector('img').alt = project.title + ' — ' + project.subtitle;
  });
  translate();
  window.addEventListener('langchange', translate);

  const prev = document.getElementById('gallery-prev');
  const next = document.getElementById('gallery-next');
  const behavior = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  function updateControls() {
    prev.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
  }
  function move(direction) {
    const ordered = direction > 0 ? tiles : [...tiles].reverse();
    const target = ordered.find(tile => direction * (tile.offsetLeft - track.scrollLeft) > 2);
    if (target) track.scrollTo({left: target.offsetLeft, behavior: behavior()});
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  track.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    if (event.target === track) move(direction);
    else tiles[tiles.indexOf(event.target) + direction]?.focus();
  });
  track.addEventListener('scroll', updateControls, {passive: true});
  new ResizeObserver(updateControls).observe(track);
  updateControls();
}

// Featured Work: vertical 3D curved image stage; clicking a row slides a detail sheet over the page.
function initFeatured() {
  const grid = document.getElementById('work-grid');
  const stage = document.getElementById('work-stage');
  const sheet = document.getElementById('project-sheet');
  const projects = (window.PROJECTS || []).filter((p) => p.group === 'featured');
  if (!grid || !sheet || !projects.length) return;

  const $ = (id) => document.getElementById(id);
  const scroller = $('sheet-scroll');
  let current = -1;
  let lastTrigger = null;

  const rowRefs = projects.map((raw, i) => {
    const p = LNG.project(raw);
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'work-row';
    row.setAttribute('aria-label', LNG.t('sheet.open') + ' ' + p.title);

    const meta = document.createElement('div');
    meta.className = 'work-row-meta';

    const title = document.createElement('h3');
    title.className = 'work-row-title';
    title.textContent = p.title;

    const sub = document.createElement('p');
    sub.className = 'work-row-sub';
    sub.textContent = p.subtitle + ', ' + p.year;

    meta.append(title, sub);

    const media = document.createElement('div');
    media.className = 'work-row-media';

    const img = document.createElement('img');
    img.src = raw.image;
    img.alt = p.title + ' preview';
    img.draggable = false;
    img.loading = 'eager';
    media.appendChild(img);

    row.append(meta, media);
    row.addEventListener('click', () => open(i, row));
    grid.appendChild(row);

    return { row, title, sub, img, raw };
  });

  function updateRowLabels() {
    rowRefs.forEach(({ row, title, sub, img, raw }) => {
      const p = LNG.project(raw);
      row.setAttribute('aria-label', LNG.t('sheet.open') + ' ' + p.title);
      title.textContent = p.title;
      sub.textContent = p.subtitle + ', ' + p.year;
      img.alt = p.title + ' preview';
    });
  }

  if (stage && typeof window.initFeaturedStage === 'function') {
    window.initFeaturedStage(stage, rowRefs.map((r) => r.row));
  }

  const DETAIL_ICONS = {
    event: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
    dates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    venue: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    track: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    stack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    release: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
    partner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    status: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>',
    format: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
    role: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    result: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>',
    type: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
    hosting: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>',
    platform: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>',
    default: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
  };

  const DETAIL_ICON_MAP = {
    'event': 'event', 'tədbir': 'event',
    'dates': 'dates', 'date': 'dates', 'tarix': 'dates',
    'venue': 'venue', 'location': 'venue', 'məkan': 'venue',
    'track': 'track', 'istiqamət': 'track',
    'stack': 'stack', 'tech': 'stack', 'texnologiyalar': 'stack',
    'release': 'release', 'version': 'release', 'buraxılış': 'release',
    'challenge partner': 'partner', 'partner': 'partner', 'çağırış tərəfdaşı': 'partner',
    'status': 'status',
    'format': 'format',
    'my role': 'role', 'role': 'role', 'mənim rolum': 'role',
    'result': 'result', 'award': 'result', 'nəticə': 'result',
    'type': 'type', 'növ': 'type',
    'hosting': 'hosting', 'hostinq': 'hosting',
    'platform': 'platform', 'platforma': 'platform'
  };

  function detailIconFor(label) {
    const k = String(label || '').trim().toLowerCase().replace(/\u0307/g, '');
    return DETAIL_ICONS[DETAIL_ICON_MAP[k] || 'default'];
  }

  function fillDetails(list, items) {
    list.replaceChildren(...items.map((t) => {
      const li = document.createElement('li');
      const idx = t.indexOf(':');
      const key = idx > 0 ? t.slice(0, idx).trim() : '';
      const val = idx > 0 ? t.slice(idx + 1).trim() : t;

      const icon = document.createElement('span');
      icon.className = 'detail-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = detailIconFor(key);

      const text = document.createElement('span');
      text.className = 'detail-text';
      if (key) {
        const kEl = document.createElement('span');
        kEl.className = 'detail-key';
        kEl.textContent = key + ':';
        text.append(kEl, document.createTextNode(' ' + val));
      } else {
        text.textContent = t;
      }

      li.append(icon, text);
      return li;
    }));
  }

  function fill(list, items) {
    list.replaceChildren(...items.map((t) => {
      const li = document.createElement('li');
      li.textContent = t;
      return li;
    }));
  }

  function render(i) {
    const p = LNG.project(projects[i]);
    current = i;
    $('sheet-year').textContent = p.year + ' · ' + p.subtitle;
    $('sheet-title').textContent = p.title;
    $('sheet-summary').textContent = p.summary;
    $('sheet-tags').replaceChildren(...p.tags.map((t) => {
      const chip = document.createElement('span');
      chip.textContent = t;
      return chip;
    }));
    const awards = $('sheet-awards');
    awards.replaceChildren(...(p.awards || []).map((t) => {
      const el = document.createElement('span');
      el.textContent = t;
      return el;
    }));
    awards.hidden = !(p.awards && p.awards.length);

    // Multi-screen projects show a responsive swipeable/navigable row instead of one wide screenshot.
    const media = $('sheet-media');
    const screensWrap = $('sheet-screens-wrap');
    const screens = $('sheet-screens');
    const screensNav = $('sheet-screens-nav');
    const hasScreens = !!(p.screens && p.screens.length);
    media.hidden = hasScreens;
    if (screensWrap) screensWrap.hidden = !hasScreens;
    if (screensNav) screensNav.hidden = !(p.screens && p.screens.length > 1);
    screens.replaceChildren(...(p.screens || []).map((s) => {
      const im = document.createElement('img');
      im.src = s.src;
      im.alt = s.alt || '';
      im.loading = 'lazy';
      return im;
    }));
    screens.scrollLeft = 0;
    if (typeof updateScreensCounter === 'function') updateScreensCounter();
    if (!hasScreens) {
      const img = $('sheet-img');
      img.src = p.image;
      img.alt = p.title + ' preview';
      if (p.live) media.href = p.live; else media.removeAttribute('href');
    }

    const story = $('sheet-story');
    story.hidden = !(p.story && p.story.length);
    const buildBento = (blk) => {
      const sec = document.createElement('section');
      sec.className = 'story-bento' + (blk.tall ? ' is-tall' : '');
      const h = document.createElement('h3');
      h.textContent = blk.heading;
      const grid = document.createElement('div');
      grid.className = 'bento-grid';
      blk.bento.forEach((t) => {
        const tile = document.createElement('div');
        tile.className = 'bento-tile bento-' + t.area;
        if (t.text) {
          t.text.forEach((line) => {
            const para = document.createElement('p');
            para.textContent = line;
            tile.appendChild(para);
          });
        } else if (t.big) {
          const big = document.createElement('strong');
          big.textContent = t.big;
          const label = document.createElement('span');
          label.textContent = t.label;
          tile.append(big, label);
        } else if (t.src) {
          const im = document.createElement('img');
          im.src = t.src;
          im.alt = t.alt || '';
          im.loading = 'lazy';
          im.draggable = false;
          tile.appendChild(im);
          if (t.caption) {
            const cap = document.createElement('span');
            cap.className = 'bento-caption';
            cap.textContent = t.caption;
            tile.appendChild(cap);
          }
        }
        grid.appendChild(tile);
      });
      sec.append(h, grid);
      return sec;
    };

    const buildStats = (blk) => {
      const sec = document.createElement('section');
      sec.className = 'story-stats';
      const h = document.createElement('h3');
      h.textContent = blk.heading;
      const grid = document.createElement('div');
      grid.className = 'stats-grid';
      blk.stats.forEach((s) => {
        const tile = document.createElement('div');
        tile.className = 'stat-tile';
        const big = document.createElement('strong');
        big.textContent = s.big;
        const label = document.createElement('span');
        label.textContent = s.label;
        tile.append(big, label);
        grid.appendChild(tile);
      });
      sec.append(h, grid);
      if (blk.note) {
        const note = document.createElement('p');
        note.className = 'stats-note';
        note.textContent = blk.note;
        sec.appendChild(note);
      }
      return sec;
    };

    const buildBlock = (blk) => {
      if (blk.bento) return buildBento(blk);
      if (blk.stats) return buildStats(blk);
      const sec = document.createElement('section');
      sec.className = 'story-block' + (blk.images && blk.images.length ? ' has-media' : '');
      const copy = document.createElement('div');
      copy.className = 'story-copy';
      const h = document.createElement('h3');
      h.textContent = blk.heading;
      copy.appendChild(h);
      (blk.text || []).forEach((t) => {
        const para = document.createElement('p');
        para.textContent = t;
        copy.appendChild(para);
      });
      sec.appendChild(copy);
      if (blk.images && blk.images.length) {
        const media = document.createElement('div');
        media.className = 'story-media';
        blk.images.forEach((ph) => {
          const fig = document.createElement('figure');
          const im = document.createElement('img');
          im.src = ph.src;
          im.alt = ph.alt || '';
          im.loading = 'lazy';
          im.draggable = false;
          fig.appendChild(im);
          if (ph.caption) {
            const cap = document.createElement('figcaption');
            cap.textContent = ph.caption;
            fig.appendChild(cap);
          }
          media.appendChild(fig);
        });
        sec.appendChild(media);
      }
      return sec;
    };
    // Consecutive text-only blocks sit side by side unless marked singleColumn.
    const items = [];
    const list = p.story || [];
    for (let k = 0; k < list.length; k++) {
      const textOnly = (b) => !b.bento && !b.stats && !b.singleColumn && !(b.images && b.images.length);
      if (textOnly(list[k]) && list[k + 1] && textOnly(list[k + 1])) {
        const pair = document.createElement('div');
        pair.className = 'story-pair';
        pair.append(buildBlock(list[k]), buildBlock(list[k + 1]));
        items.push(pair);
        k++;
      } else {
        items.push(buildBlock(list[k]));
      }
    }
    story.replaceChildren(...items);

    const qr = $('sheet-qr');
    qr.hidden = !p.qr;
    if (p.qr) $('sheet-qr-img').src = p.qr;
    fill($('sheet-did'), p.did || []);
    fillDetails($('sheet-details'), p.details || []);

    const actions = $('sheet-actions');
    actions.replaceChildren();
    [[LNG.t('sheet.live'), p.live, 'btn btn-primary'], [LNG.t('sheet.source'), p.source, 'btn btn-ghost']].forEach(([label, href, cls]) => {
      if (!href) return;
      const a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.className = cls;
      a.textContent = label;
      actions.appendChild(a);
    });

    const prev = projects[(i - 1 + projects.length) % projects.length];
    const next = projects[(i + 1) % projects.length];
    $('sheet-prev-title').textContent = prev.title;
    $('sheet-next-title').textContent = next.title;
    scroller.scrollTop = 0;
  }

  function open(i, trigger) {
    lastTrigger = trigger || lastTrigger;
    render(i);
    sheet.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.classList.add('sheet-locked');
    setTimeout(() => $('sheet-close').focus({ preventScroll: true }), 50);
  }

  function close() {
    if (!sheet.classList.contains('is-open')) return;
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sheet-locked');
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  }

  // Mouse drag-to-scroll for the sideways row (touch and trackpads already scroll natively).
  const dragScroll = (el) => {
    let down = false, sx = 0, sl = 0;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; sx = e.clientX; sl = el.scrollLeft;
      el.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (e) => { if (down) el.scrollLeft = sl - (e.clientX - sx); });
    const up = () => { down = false; el.classList.remove('is-dragging'); };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };
  const screensEl = $('sheet-screens');
  const screensCounter = $('screens-counter');
  const screensPrev = $('screens-prev');
  const screensNext = $('screens-next');
  const pad2 = (n) => (n < 10 ? '0' + n : '' + n);

  function getActiveScreenIndex() {
    if (!screensEl) return 0;
    const imgs = Array.from(screensEl.children);
    if (!imgs.length) return 0;
    const left = screensEl.scrollLeft;
    let best = 0;
    let bestDist = Infinity;
    imgs.forEach((im, idx) => {
      const dist = Math.abs(im.offsetLeft - left);
      if (dist < bestDist) {
        bestDist = dist;
        best = idx;
      }
    });
    return best;
  }

  function updateScreensCounter() {
    if (!screensEl || !screensCounter) return;
    const total = screensEl.children.length;
    if (!total) return;
    const idx = getActiveScreenIndex();
    screensCounter.textContent = pad2(idx + 1) + ' / ' + pad2(total);
    if (screensPrev) screensPrev.disabled = idx <= 0;
    if (screensNext) screensNext.disabled = idx >= total - 1;
  }

  function scrollToScreen(idx) {
    if (!screensEl) return;
    const imgs = Array.from(screensEl.children);
    if (!imgs.length) return;
    const clamped = Math.max(0, Math.min(imgs.length - 1, idx));
    screensEl.scrollTo({ left: imgs[clamped].offsetLeft, behavior: 'smooth' });
  }

  if (screensEl) {
    dragScroll(screensEl);
    screensEl.addEventListener('scroll', updateScreensCounter, { passive: true });
  }
  if (screensPrev) screensPrev.addEventListener('click', () => scrollToScreen(getActiveScreenIndex() - 1));
  if (screensNext) screensNext.addEventListener('click', () => scrollToScreen(getActiveScreenIndex() + 1));

  const step = (d) => render((current + d + projects.length) % projects.length);

  $('sheet-close').addEventListener('click', close);
  $('sheet-prev').addEventListener('click', () => step(-1));
  $('sheet-next').addEventListener('click', () => step(1));
  document.addEventListener('keydown', (e) => {
    if (!sheet.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
  });

  window.addEventListener('langchange', () => {
    updateRowLabels();
    if (sheet.classList.contains('is-open') && current >= 0) {
      const top = scroller.scrollTop;
      render(current);
      scroller.scrollTop = top;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initFeatured();
  initGallery();
});

// Automatically identify the user when the page loads
identifyChatbaseUser();
