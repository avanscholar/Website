// ============================================================
// PAGE.JS — handles all sub-pages inside /page/
// Reads INFO from ../data/info.js (loaded before this script)
// ============================================================

'use strict';

// ============================================================
// Icons (subset used on sub-pages)
// ============================================================
const PAGE_ICONS = {
  home: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
};

// ============================================================
// Helpers
// ============================================================
const $p = id => document.getElementById(id);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// ============================================================
// NAV (sub-page version — links between pages)
// ============================================================
function buildNav(currentPage) {
  const logo = $p('nav-logo');
  logo.textContent = INFO.shortName || INFO.name;
  logo.href = '../index.html';

  const ul = $p('nav-links');

  const items = [
    { page: null,             href: '../index.html',         label: 'Home'            },
    { page: 'research',       href: 'research.html',         label: 'Research/Software' },
    { page: 'publications',   href: 'publications.html',     label: 'Publications'    },
    { page: 'workexperience', href: 'workexperience.html',   label: 'Work Experience' },
    { page: 'awards',         href: 'awards.html',           label: 'Awards'          },
    { page: 'education',      href: 'education.html',        label: 'Education'       },
    { page: 'news',           href: 'news.html',             label: 'News/Update'            },
    { page: 'gallery',        href: 'gallery.html',          label: 'Gallery'         },
    { page: 'contact',        href: 'contact.html',          label: 'Contact'         },
  ];

  items.forEach(item => {
    const li = document.createElement('li');
    const a  = document.createElement('a');
    a.href = item.href;
    a.textContent = item.label;
    if (item.external) { a.target = '_blank'; a.rel = 'noopener'; }
    if (item.page === currentPage) a.classList.add('active');
    li.appendChild(a);
    ul.appendChild(li);
  });

  // Hamburger toggle
  const toggle = document.querySelector('.nav-toggle');
  toggle.addEventListener('click', () => ul.classList.toggle('open'));
  ul.addEventListener('click', e => { if (e.target.tagName === 'A' && !e.target.closest('[target]')) ul.classList.remove('open'); });
}

// ============================================================
// PAGE BANNER (dark header beneath nav)
// ============================================================
function buildBanner(title, meta) {
  const banner = $p('page-banner');
  if (!banner) return;

  banner.innerHTML = `
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="../index.html">Home</a>
        <span class="breadcrumb-sep">/</span>
        <span>${title}</span>
      </nav>
      <h1>${title}</h1>
      ${meta ? `<p class="page-banner-meta">${meta}</p>` : ''}
    </div>
  `;
}

// ============================================================
// FOOTER
// ============================================================
function buildFooter() {
  const footer = $p('site-footer');
  if (!footer) return;
  const now = new Date();
  const yr = now.getFullYear();
  const lastUpdated = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  footer.innerHTML = `
    <p>&copy; ${yr} ${INFO.name} &middot; ${INFO.institution}</p>
    <p style="margin-top:.4rem;font-size:.73rem;opacity:.7;">Last updated: ${lastUpdated}</p>
  `;
}

// ============================================================
// SCROLL-TO-TOP
// ============================================================
function initScrollTop() {
  const btn = $p('scroll-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ============================================================
// CONTENT RENDERERS
// Each function receives the <main id="page-content"> element
// ============================================================

// ---- About ----
function renderAbout(main) {
  const paras = (Array.isArray(INFO.bio) ? INFO.bio : [INFO.bio])
    .map(p => `<p>${p}</p>`).join('');

  main.innerHTML = `
    <div class="container">
      <div class="hero-grid" style="padding-bottom:2.5rem;border-bottom:1px solid var(--clr-border);margin-bottom:2.5rem;">
        <div class="hero-info">
          <h2 style="font-size:1.6rem;margin-bottom:.25rem;">${INFO.name}</h2>
          <p class="hero-subtitle">${INFO.title}</p>
          <p class="hero-institution">${[INFO.department, INFO.institution].filter(Boolean).join(' &middot; ')}</p>
          ${INFO.location ? `<p style="font-size:.82rem;color:var(--clr-muted);margin-bottom:1.25rem;">${INFO.location}</p>` : ''}
          <div class="hero-links">
            ${INFO.links.email ? `<a href="mailto:${INFO.links.email}" class="hero-link hero-link-primary">Email</a>` : ''}
            ${INFO.links.cv    ? `<a href="../${INFO.links.cv}" class="hero-link hero-link-outline" target="_blank">CV / Résumé</a>` : ''}
            ${INFO.links.scholar ? `<a href="${INFO.links.scholar}" class="hero-link hero-link-outline" target="_blank">Google Scholar</a>` : ''}
          </div>
        </div>
        <div class="hero-photo-wrap">
          <img class="hero-photo" src="${INFO.photo}" alt="Photo of ${INFO.name}" onerror="this.style.display='none'">
        </div>
      </div>

      <h2 class="section-title" style="margin-bottom:1.25rem;">Biography</h2>
      <div class="about-body">${paras}</div>

      ${INFO.researchTags && INFO.researchTags.length ? `
        <div style="margin-top:2.5rem;">
          <h3 style="font-size:.85rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--clr-muted);margin-bottom:.85rem;">Research Keywords</h3>
          <div class="hero-tags">${INFO.researchTags.map(t => `<span class="hero-tag">${t}</span>`).join('')}</div>
        </div>
      ` : ''}
    </div>
  `;
}

// ---- Research ----
function renderResearch(main) {
  const interests = INFO.research || [];
  const projects  = INFO.researchProjects || [];
  const software  = INFO.software || [];

  const headerFigures = [
    { src: "../assets/role_ai.jpg", alt: "The Role of AI and Optimization in Sustainable Engineering and the Circular Economy", title: "The Role of AI and Optimization in Sustainable Engineering and the Circular Economy" },
    { src: "../assets/goal.png", alt: "Research breadth and goals", title: "Research Breadth and Goals" },
    { src: "../assets/lab.png", alt: "Scope of potential lab", title: "Scope of Potential Lab." },
  ];

  const endOfLifeFigures = [
    { src: "../assets/recycle.png", alt: "Recycle-BERT for Plastic Recycling", title: "Recycle-BERT for Plastic Recycling" },
    { src: "../assets/sustain.png", alt: "Sustain-LLaMA for Life Cycle and Environmental Impact Data", title: "Sustain-LLaMA for Life Cycle and Environmental Impact Data" },
    { src: "../assets/battery.png", alt: "AI-driven Battery Recycling Intelligence", title: "AI-driven Battery Recycling Intelligence" },
  ];

  const processModelingFigures = [
    { src: "../assets/methanol.png", alt: "Methanol process modeling framework", title: "Methanol Process Modeling Framework", },
    { src: "../assets/gasification.png", alt: "Gasification process modeling framework", title: "Gasification Process Modeling Framework" },
    { src: "../assets/allocation.png", alt: "Gasification process modeling framework", title: "Waste Allocation for Better Utilization" },
  ];

  const sustainableCircularFigures = [
    { src: "../assets/circularsystem.png", alt: "Sustainable and circular systems engineering framework", title: "Sustainable and Circular Systems Engineering Framework" },
    null,
    null,
  ];

  const scientificCurationFigures = [
    { src: "../assets/exscibert.png", alt: "Ex-SciBERT scientific data curation framework", title: "Scientific Discover for Renewable Energy" },
    { src: "../assets/ccullama.png", alt: "CCU-LLaMA scientific knowledge extraction framework", title: "CCU-LlaMA: Carbon Capture Tech. Assistant" },
    null,
  ];

  const academiaIndustryFigures = [null, null, null];

  const interestCards = interests.map(r => `
    <div class="research-interest-block">
      <div class="research-card">
        ${r.icon ? `<div class="research-icon">${r.icon}</div>` : ''}
        <h3>${r.title}</h3>
        <p>${r.description}</p>
      </div>
    </div>
  `).join('');

  const allResearchFigures = [
    ...endOfLifeFigures,
    ...processModelingFigures,
    ...sustainableCircularFigures,
    ...scientificCurationFigures,
    ...academiaIndustryFigures,
  ].filter(Boolean);

  const softwareCards = software.map(s => {
    const tags = (s.tags || []).map(t => `<span class="pub-tag">${t}</span>`).join('');
    const links = Object.entries(s.links || {})
      .filter(([, url]) => url)
      .map(([label, url]) => `<a href="${url}" class="pub-link" target="_blank" rel="noopener">${label === 'software' ? 'Launch Software' : cap(label)}</a>`)
      .join('');
    return `
      <div class="software-card">
        <div class="software-content">
          <div class="rp-header">
            <h3 class="rp-title">${s.title}</h3>
            <span class="rp-status rp-status--ongoing">Software</span>
          </div>
          <p class="rp-description">${s.description}</p>
          ${tags ? `<div class="pub-tags">${tags}</div>` : ''}
          ${links ? `<div class="pub-links">${links}</div>` : ''}
        </div>
        <div class="software-image">
          <img src="../assets/Battery%20Recycling%20Knowledge%20Intelligence%20Infographic.png" alt="Battery Recycling Literature-Driven Network Intelligence Module infographic" loading="lazy">
        </div>
      </div>
    `;
  }).join('');

  const projectCards = projects.map(p => {
    const tags  = (p.tags  || []).map(t => `<span class="pub-tag">${t}</span>`).join('');
    const links = Object.entries(p.links || {})
      .filter(([, url]) => url)
      .map(([label, url]) => `<a href="${url}" class="pub-link" target="_blank" rel="noopener">${cap(label)}</a>`)
      .join('');
    const statusClass = p.status ? `rp-status--${p.status.toLowerCase()}` : '';
    return `
      <div class="rp-card">
        ${p.image ? `<div class="rp-image"><img src="${p.image}" alt="${p.title}" loading="lazy"></div>` : ''}
        <div class="rp-content">
          <div class="rp-header">
            <h3 class="rp-title">${p.title}</h3>
            ${p.status ? `<span class="rp-status ${statusClass}">${p.status}</span>` : ''}
          </div>
          <p class="rp-description">${p.description}</p>
          ${tags  ? `<div class="pub-tags">${tags}</div>`  : ''}
          ${links ? `<div class="pub-links">${links}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');

  main.innerHTML = `
    <div class="container">
      ${interests.length ? `
        <h2 class="section-title">Research Interests</h2>
        <div class="research-overview-carousel" aria-label="Research overview figures">
          <button type="button" class="research-carousel-arrow research-carousel-prev" aria-label="Previous research overview">&#8592;</button>
          <figure class="research-featured-figure research-zoom-trigger" tabindex="0" role="button" aria-label="Enlarge ${headerFigures[0].alt}">
            <figcaption class="research-figure-title" id="research-carousel-title">${headerFigures[0].title}</figcaption>
            <img id="research-carousel-img" src="${headerFigures[0].src}" alt="${headerFigures[0].alt}" loading="eager">
          </figure>
          <button type="button" class="research-carousel-arrow research-carousel-next" aria-label="Next research overview">&#8594;</button>
          <div class="research-carousel-dots" aria-label="Research overview position">
            ${headerFigures.map((_, i) => `<button type="button" class="research-carousel-dot${i === 0 ? ' active' : ''}" data-index="${i}" aria-label="Show overview figure ${i + 1}"></button>`).join('')}
          </div>
        </div>

        <div class="rp-list" style="margin-bottom:2rem;">${interestCards}</div>
        ${allResearchFigures.length ? `
          <h2 class="section-title">Research Highlights</h2>
          <div class="research-highlights-carousel research-highlights-two" aria-label="Research highlights">
            <button type="button" class="research-highlights-arrow research-highlights-prev" aria-label="Previous research highlights">&#8592;</button>
            <div class="research-highlight-pair" id="research-highlight-pair"></div>
            <button type="button" class="research-highlights-arrow research-highlights-next" aria-label="Next research highlights">&#8594;</button>
            <div class="research-highlight-counter"><span id="research-highlight-current">1</span>–<span id="research-highlight-end">${Math.min(2, allResearchFigures.length)}</span> / ${allResearchFigures.length}</div>
          </div>
        ` : ''}
      ` : ''}
      ${software.length ? `
        <h2 class="section-title">Software Tools</h2>
        <div class="rp-list" style="margin-bottom:3rem;">${softwareCards}</div>
      ` : ''}
      ${projects.length ? `
        <h2 class="section-title">Research Projects</h2>
        <div class="rp-list">${projectCards}</div>
      ` : ''}
    </div>
    <div id="research-lightbox" class="research-lightbox" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Enlarged research figure">
      <button type="button" class="research-lightbox-close" aria-label="Close enlarged figure">&times;</button>
      <img class="research-lightbox-img" src="" alt="">
    </div>
  `;

  const highlightPair = main.querySelector('#research-highlight-pair');
  const highlightCurrent = main.querySelector('#research-highlight-current');
  const highlightEnd = main.querySelector('#research-highlight-end');
  let highlightIndex = 0;

  function showHighlights(index) {
    if (!allResearchFigures.length || !highlightPair) return;
    highlightIndex = (index + allResearchFigures.length) % allResearchFigures.length;
    const visible = [
      allResearchFigures[highlightIndex],
      allResearchFigures[(highlightIndex + 1) % allResearchFigures.length],
    ].filter(Boolean);

    highlightPair.innerHTML = visible.map(fig => `
      <figure class="research-scroll-card research-zoom-trigger" tabindex="0" role="button" aria-label="Enlarge ${fig.alt}">
        ${fig.title ? `<figcaption class="research-figure-title">${fig.title}</figcaption>` : ''}
        <img src="${fig.src}" alt="${fig.alt}" loading="lazy">
      </figure>
    `).join('');

    highlightPair.querySelectorAll('.research-zoom-trigger').forEach(figure => {
      const img = figure.querySelector('img');
      figure.addEventListener('click', () => openResearchFigure(img));
      figure.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openResearchFigure(img);
        }
      });
    });

    if (highlightCurrent) highlightCurrent.textContent = String(highlightIndex + 1);
    if (highlightEnd) highlightEnd.textContent = String(Math.min(highlightIndex + 2, allResearchFigures.length));
  }

  main.querySelector('.research-highlights-prev')?.addEventListener('click', e => {
    e.stopPropagation();
    showHighlights(highlightIndex - 2);
  });
  main.querySelector('.research-highlights-next')?.addEventListener('click', e => {
    e.stopPropagation();
    showHighlights(highlightIndex + 2);
  });

  showHighlights(0);

  const carouselImg = main.querySelector('#research-carousel-img');
  const carouselTitle = main.querySelector('#research-carousel-title');
  const carouselFigure = main.querySelector('.research-overview-carousel .research-featured-figure');
  const carouselDots = [...main.querySelectorAll('.research-carousel-dot')];
  let overviewIndex = 0;

  function showOverview(index) {
    overviewIndex = (index + headerFigures.length) % headerFigures.length;
    const fig = headerFigures[overviewIndex];
    if (carouselImg) {
      carouselImg.src = fig.src;
      carouselImg.alt = fig.alt;
    }
    if (carouselTitle) carouselTitle.textContent = fig.title || '';
    if (carouselFigure) carouselFigure.setAttribute('aria-label', `Enlarge ${fig.alt}`);
    carouselDots.forEach((dot, i) => dot.classList.toggle('active', i === overviewIndex));
  }

  main.querySelector('.research-carousel-prev')?.addEventListener('click', e => {
    e.stopPropagation();
    showOverview(overviewIndex - 1);
  });
  main.querySelector('.research-carousel-next')?.addEventListener('click', e => {
    e.stopPropagation();
    showOverview(overviewIndex + 1);
  });
  carouselDots.forEach(dot => {
    dot.addEventListener('click', e => {
      e.stopPropagation();
      showOverview(Number(dot.dataset.index));
    });
  });

  const lightbox = main.querySelector('#research-lightbox');
  const lightboxImg = lightbox ? lightbox.querySelector('.research-lightbox-img') : null;
  const closeBtn = lightbox ? lightbox.querySelector('.research-lightbox-close') : null;

  function openResearchFigure(img) {
    if (!lightbox || !lightboxImg || !img) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }

  function closeResearchFigure() {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lightboxImg.removeAttribute('src');
  }

  main.querySelectorAll('.research-zoom-trigger').forEach(figure => {
    const img = figure.querySelector('img');
    figure.addEventListener('click', () => openResearchFigure(img));
    figure.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openResearchFigure(img);
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeResearchFigure);
  if (lightbox) {
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) closeResearchFigure();
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('open')) {
      closeResearchFigure();
    }
  });
}

// ---- Publications ----
function renderPublications(main) {
  const pubs        = INFO.publications;
  const articles    = pubs.filter(p => p.type === 'journal' || p.type === 'preprint' || p.type === 'book-chapter');
  const conferences = pubs.filter(p => p.type === 'conference' || p.type === 'workshop');

  function pubHTML(pub) {
    const tags  = (pub.tags  || []).map(t => `<span class="pub-tag">${t}</span>`).join('');
    const links = Object.entries(pub.links || {})
      .filter(([, url]) => url)
      .map(([label, url]) => `<a href="${url}" class="pub-link" target="_blank" rel="noopener">${cap(label)}</a>`)
      .join('');
    return `
      <div class="pub-item${pub.featured ? ' featured' : ''}">
        ${pub.featured ? '<span class="pub-badge">Featured</span>' : ''}
        <div class="pub-title">${pub.title}</div>
        <div class="pub-authors">${pub.authors}</div>
        <div class="pub-venue"><strong>${pub.venue}</strong> &middot; ${pub.year}</div>
        ${tags  ? `<div class="pub-tags">${tags}</div>`  : ''}
        ${links ? `<div class="pub-links">${links}</div>` : ''}
      </div>
    `;
  }

  main.innerHTML = `
    <div class="container">
      <div class="pub-summary">
        <div class="pub-summary-stat">
          <span class="pub-summary-num">${pubs.length}</span>
          <span class="pub-summary-label">Total Outcomes</span>
        </div>
        <div class="pub-summary-stat">
          <span class="pub-summary-num">${articles.length}</span>
          <span class="pub-summary-label">Peer-reviewed Articles</span>
        </div>
        <div class="pub-summary-stat">
          <span class="pub-summary-num">${conferences.length}</span>
          <span class="pub-summary-label">Conference Papers/Presentations</span>
        </div>
      </div>

      ${articles.length ? `
        <h2 class="section-title">Articles &amp; Book Chapters</h2>
        <div class="pub-list" style="margin-bottom:2.5rem;">${articles.map(pubHTML).join('')}</div>
      ` : ''}

      ${conferences.length ? `
        <h2 class="section-title">Conferences</h2>
        <div class="pub-list">${conferences.map(pubHTML).join('')}</div>
      ` : ''}
    </div>
  `;
}

// ---- Awards ----
function renderAwards(main) {
  if (!INFO.awards || !INFO.awards.length) {
    main.innerHTML = '<div class="container"><p>No awards listed.</p></div>';
    return;
  }

  const items = INFO.awards.map(a => `
    <div class="award-item">
      <div class="award-year">${a.year}</div>
      <div class="award-content">
        <div class="award-title">${a.title}</div>
        <div class="award-org">${a.organization}</div>
        ${a.description ? `<div class="award-desc">${a.description}</div>` : ''}
      </div>
    </div>
  `).join('');

  main.innerHTML = `<div class="container"><div class="awards-list">${items}</div></div>`;
}

// ---- Education ----
function renderEducation(main) {
  if (!INFO.education || !INFO.education.length) {
    main.innerHTML = '<div class="container"><p>No education listed.</p></div>';
    return;
  }

  const items = INFO.education.map(e => {
    const meta = [];
    if (e.advisor) meta.push(`Advisor: ${e.advisor}`);
    if (e.thesis)  meta.push(`Thesis: <em>${e.thesis}</em>`);
    if (e.honors)  meta.push(e.honors);

    return `
      <div class="edu-item">
        <div class="edu-degree">${e.degree}</div>
        <div class="edu-institution">${e.institution}</div>
        <div class="edu-year">${e.year}</div>
        ${meta.length ? `<div class="edu-meta">${meta.join('<br>')}</div>` : ''}
      </div>
    `;
  }).join('');

  main.innerHTML = `<div class="container"><div class="edu-timeline">${items}</div></div>`;
}

// ---- Work Experience ----
function renderWorkExperience(main) {
  const jobs = INFO.workExperience || [];

  if (!jobs.length) {
    main.innerHTML = '<div class="container"><p>No work experience listed.</p></div>';
    return;
  }

  const items = jobs.map(j => {
    const bullets = (j.highlights || []).map(h => `<li>${h}</li>`).join('');
    return `
      <div class="edu-item">
        <div class="edu-degree">${j.role}</div>
        <div class="edu-institution">${j.organization}${j.department ? ` &middot; ${j.department}` : ''}</div>
        <div class="edu-year">${j.period}</div>
        ${j.location ? `<div class="edu-meta">${j.location}</div>` : ''}
        ${j.description ? `<div class="edu-meta" style="margin-top:.35rem;">${j.description}</div>` : ''}
        ${bullets ? `<ul class="work-highlights">${bullets}</ul>` : ''}
      </div>
    `;
  }).join('');

  main.innerHTML = `<div class="container"><div class="edu-timeline">${items}</div></div>`;
}

// ---- Contact ----
function renderContact(main) {
  main.innerHTML = `
    <div class="container">
      <div class="about-body">
        <h2 class="section-title">Contact Information</h2>
        <p><strong>Address:</strong> ${INFO.location || ''}</p>
        <p><strong>Email:</strong> <a href="mailto:${INFO.email}">${INFO.email}</a></p>
        <p><strong>Mobile:</strong> ${INFO.mobile || ''}</p>
        ${INFO.links && INFO.links.linkedin ? `<p><strong>LinkedIn:</strong> <a href="${INFO.links.linkedin}" target="_blank" rel="noopener">View profile</a></p>` : ''}
      </div>
    </div>
  `;
}

// ---- News ----
function renderNews(main) {
  const news = INFO.news || [];

  if (!news.length) {
    main.innerHTML = '<div class="container"><p>No news yet.</p></div>';
    return;
  }

  const items = news.map(n => `
    <div class="news-item">
      <div class="news-date">${n.date}</div>
      <div class="news-text">${n.text}</div>
    </div>
  `).join('');

  main.innerHTML = `<div class="container"><div class="news-list">${items}</div></div>`;
}

// ---- Gallery ----
function renderGallery(main) {
  const photos = INFO.gallery || [];

  if (!photos.length) {
    main.innerHTML = '<div class="container"><p>No photos yet.</p></div>';
    return;
  }

  function albumName(category) {
    const c = (category || '').toLowerCase();
    if (c.includes('conference') || c.includes('aiche')) return 'Conferences';
    if (c.includes('outing') || c.includes('entertain')) return 'Entertainment & Outings';
    if (c.includes('cricket')) return 'Cricket';
    if (c.includes('graduate')) return 'Graduate Seminar';
    if (c.includes('scematic') || c.includes('schematic')) return 'Schematic Pictures';
    return category || 'Other';
  }

  const albums = new Map();
  photos.forEach((photo, index) => {
    const name = albumName(photo.category);
    if (!albums.has(name)) albums.set(name, []);
    albums.get(name).push({ ...photo, originalIndex: index });
  });

  const albumCards = [...albums.entries()].map(([name, items]) => {
    const cover = items[0];
    return `
      <button type="button" class="gallery-album-card" data-album="${name}">
        <div class="gallery-album-image">
          <img src="${cover.thumb || cover.url}" alt="${name}" loading="lazy">
          <span class="gallery-album-count">${items.length} photo${items.length === 1 ? '' : 's'}</span>
        </div>
        <div class="gallery-album-info">
          <h3>${name}</h3>
          <p>Open album</p>
        </div>
      </button>
    `;
  }).join('');

  main.innerHTML = `
    <div class="container">
      <div id="gallery-albums" class="gallery-albums">${albumCards}</div>

      <div id="gallery-album-view" class="gallery-album-view" hidden>
        <div class="gallery-album-toolbar">
          <button type="button" id="gallery-back" class="pub-filter-btn">&larr; All albums</button>
          <div>
            <h2 id="gallery-album-title" class="section-title" style="margin-bottom:.15rem;"></h2>
            <p id="gallery-album-meta" style="font-size:.8rem;color:var(--clr-muted);"></p>
          </div>
        </div>
        <div id="gallery-photo-grid" class="gallery-grid"></div>
      </div>
    </div>

    <div id="lightbox" class="lightbox" role="dialog" aria-modal="true" aria-label="Photo lightbox">
      <button class="lightbox-btn lightbox-prev" id="lb-prev" aria-label="Previous photo">&#8592;</button>
      <div class="lightbox-inner">
        <button class="lightbox-close" id="lb-close" aria-label="Close lightbox">&times;</button>
        <img class="lightbox-img" id="lb-img" src="" alt="">
        <p class="lightbox-caption" id="lb-caption"></p>
        <span class="lightbox-counter" id="lb-counter"></span>
      </div>
      <button class="lightbox-btn lightbox-next" id="lb-next" aria-label="Next photo">&#8594;</button>
    </div>
  `;

  const albumsEl = main.querySelector('#gallery-albums');
  const albumView = main.querySelector('#gallery-album-view');
  const photoGrid = main.querySelector('#gallery-photo-grid');
  const albumTitle = main.querySelector('#gallery-album-title');
  const albumMeta = main.querySelector('#gallery-album-meta');
  const backBtn = main.querySelector('#gallery-back');

  let activePhotos = [];
  let current = 0;

  function showAlbum(name) {
    activePhotos = albums.get(name) || [];
    albumTitle.textContent = name;
    albumMeta.textContent = `${activePhotos.length} photo${activePhotos.length === 1 ? '' : 's'}`;
    photoGrid.innerHTML = activePhotos.map((photo, i) => `
      <button type="button" class="gallery-card" data-index="${i}" aria-label="Open ${photo.caption || name}">
        <img src="${photo.thumb || photo.url}" alt="${photo.caption || name}" loading="lazy">
        <div class="gallery-card-overlay">
          <p class="gallery-card-caption">${photo.caption || ''}</p>
        </div>
      </button>
    `).join('');

    albumsEl.hidden = true;
    albumView.hidden = false;

    photoGrid.querySelectorAll('.gallery-card').forEach(card => {
      card.addEventListener('click', () => open(parseInt(card.dataset.index, 10)));
    });
  }

  function showAlbums() {
    albumView.hidden = true;
    albumsEl.hidden = false;
    activePhotos = [];
  }

  main.querySelectorAll('.gallery-album-card').forEach(card => {
    card.addEventListener('click', () => showAlbum(card.dataset.album));
  });
  backBtn.addEventListener('click', showAlbums);

  const lightbox = main.querySelector('#lightbox');
  const lbImg = main.querySelector('#lb-img');
  const lbCap = main.querySelector('#lb-caption');
  const lbCtr = main.querySelector('#lb-counter');
  const lbClose = main.querySelector('#lb-close');
  const lbPrev = main.querySelector('#lb-prev');
  const lbNext = main.querySelector('#lb-next');

  function open(index) {
    if (!activePhotos.length) return;
    current = ((index % activePhotos.length) + activePhotos.length) % activePhotos.length;
    const photo = activePhotos[current];
    lbImg.src = photo.url;
    lbImg.alt = photo.caption || '';
    lbCap.textContent = photo.caption || '';
    lbCtr.textContent = `${current + 1} / ${activePhotos.length}`;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function close() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { lbImg.src = ''; }, 250);
  }

  lbClose.addEventListener('click', close);
  lbPrev.addEventListener('click', () => open(current - 1));
  lbNext.addEventListener('click', () => open(current + 1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); open(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); open(current + 1); }
  });
}


// ============================================================
// PAGE REGISTRY
// ============================================================
const PAGES = {
  about: {
    title:  'About',
    meta:   null,
    render: renderAbout,
  },
  research: {
    title:  'Research/Software',
    meta:   'Research interests, software tools &amp; active projects',
    render: renderResearch,
  },
  publications: {
    title:  'Publications',
    meta:   () => `${INFO.publications.length} publications`,
    render: renderPublications,
  },
  workexperience: {
    title:  'Work Experience',
    meta:   'Professional &amp; research positions',
    render: renderWorkExperience,
  },
  awards: {
    title:  'Awards &amp; Honors',
    meta:   'Recognition &amp; fellowships',
    render: renderAwards,
  },
  education: {
    title:  'Education',
    meta:   'Academic background',
    render: renderEducation,
  },
  news: {
    title:  'News/Update',
    meta:   () => `${(INFO.news || []).length} updates`,
    render: renderNews,
  },
  gallery: {
    title:  'Gallery',
    meta:   () => `${(INFO.gallery || []).length} photos`,
    render: renderGallery,
  },
  contact: {
    title:  'Contact',
    meta:   'Get in touch',
    render: renderContact,
  },
};

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const pageKey = document.body.dataset.page;
  const page    = PAGES[pageKey];

  if (page) {
    const meta = typeof page.meta === 'function' ? page.meta() : page.meta;
    document.title = `${page.title.replace(/&amp;/g, '&')} — ${INFO.name}`;
    buildNav(pageKey);
    buildBanner(page.title, meta);
    page.render($p('page-content'));
  } else {
    buildNav(null);
  }

  buildFooter();
  initScrollTop();
});
