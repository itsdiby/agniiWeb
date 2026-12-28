/* ═══════════════════════════════════════════════════════════
   Agniii Web — Interactive Documentation Engine
   Zero dependencies · Pure vanilla ES6+
   ═══════════════════════════════════════════════════════════ */

(function () {
  const DATA = window.AGNIII_DATA;
  if (!DATA) return;

  const state = {
    category: 'all',
    search: '',
    syntax: 'prefix', // 'prefix' | 'slash'
    perm: 'all',
    guide: DATA.guides[0]?.id || 'start',
  };

  // Flatten commands for search & totals
  const ALL_COMMANDS = [];
  Object.entries(DATA.categories).forEach(([catKey, cat]) => {
    cat.commands.forEach((cmd) => {
      ALL_COMMANDS.push({ ...cmd, catKey, catLabel: cat.label, catIcon: cat.icon });
    });
  });

  // Helpers
  const $ = (id) => document.getElementById(id);
  const esc = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  async function copyText(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    if (btn) {
      const prev = btn.textContent;
      btn.textContent = 'Copied!';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove('copied');
      }, 1400);
    }
    showToast(`Copied: ${text}`);
  }

  function matchesPermFilter(perm, filter) {
    const p = String(perm || '').toLowerCase();
    if (filter === 'all') return true;
    if (filter === 'everyone') return p.includes('everyone');
    if (filter === 'manage') return p.includes('manage server') || p.includes('staff') || p.includes('opener');
    if (filter === 'mod') return /ban|kick|moderate|manage messages|manage channels/.test(p);
    if (filter === 'vc') return p.includes('same vc') || p.includes('dj') || p.includes('vc owner');
    if (filter === 'owner') return p.includes('owner') || p.includes('admin');
    return true;
  }

  function getPermClass(perm) {
    const p = String(perm || '').toLowerCase();
    if (p.includes('owner') || p.includes('admin')) return 'owner';
    if (/ban|kick|moderate|manage/.test(p)) return 'mod';
    return '';
  }

  // Wire Invite URLs & Dynamic Stats
  ['navInvite', 'heroInvite', 'ctaInvite'].forEach((id) => {
    const el = $(id);
    if (el) el.href = DATA.bot.inviteUrl;
  });
  const statCmds = $('statCmds');
  if (statCmds) statCmds.textContent = `${ALL_COMMANDS.length}`;

  // Navbar scroll & mobile menu
  const navbar = $('navbar');
  const navLinks = $('navLinks');
  window.addEventListener('scroll', () => {
    navbar?.classList.toggle('scrolled', window.scrollY > 24);
  });
  $('mobileMenuBtn')?.addEventListener('click', () => {
    navLinks?.classList.toggle('open');
  });
  navLinks?.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => navLinks.classList.remove('open'))
  );

  // Subtle bento card spotlight hover
  document.querySelectorAll('.bento-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // Hero Interactive Discord V2 Mockup
  function renderMockup(key) {
    const m = DATA.mockups[key] || DATA.mockups.music;
    const card = $('mockupCard');
    if (!card) return;
    card.style.borderLeftColor = m.accent;
    const formattedBody = m.body
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[(.*?)\]\((.*?)\)/g, '<span style="color:#ff7b93;text-decoration:underline;">$1</span>');

    const progressHtml = m.progress
      ? `<div class="v2-sep"></div>
         <div class="v2-progress-wrap">
           <span>${esc(m.progress[0])}</span>
           <div class="v2-progress"><div class="v2-progress-fill"></div></div>
           <span>${esc(m.progress[1])}</span>
         </div>`
      : '';

    const btnsHtml = m.buttons
      .map((b) => `<span class="v2-btn ${esc(b.cls)}">${esc(b.label)}</span>`)
      .join('');

    card.innerHTML = `
      <div class="v2-title">${esc(m.title)}</div>
      <div class="v2-sep"></div>
      <div class="v2-row-flex">
        <div class="v2-meta">${formattedBody}</div>
        <div class="v2-art">${m.art}</div>
      </div>
      ${progressHtml}
      <div class="v2-sep"></div>
      <div class="v2-btns">${btnsHtml}</div>
      <div class="v2-sep"></div>
      <div style="font-size:0.7rem;color:#b2adb9;">${esc(m.filterNote)}</div>
      <div class="v2-sep"></div>
      <div class="v2-footer">♥ Mᴀᴅᴇ Bʏ <span>ɪᴛꜱᴅɪʙʏ</span> ♥</div>
    `;
  }

  document.querySelectorAll('#mockupTabs .mockup-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#mockupTabs .mockup-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderMockup(tab.dataset.mock);
    });
  });
  renderMockup('music');

  // Docs Sidebar
  function renderSidebar() {
    const sb = $('docsSidebar');
    if (!sb) return;
    const catEntries = Object.entries(DATA.categories);
    const items = catEntries
      .map(
        ([key, cat]) => `
        <button class="sidebar-item ${state.category === key ? 'active' : ''}" data-cat="${esc(key)}" type="button">
          <span class="left"><span>${esc(cat.icon)}</span><span>${esc(cat.label)}</span></span>
          <span class="sidebar-count">${cat.commands.length}</span>
        </button>`
      )
      .join('');

    sb.innerHTML = `
      <div class="sidebar-group">
        <div class="sidebar-heading">Overview</div>
        <button class="sidebar-item ${state.category === 'all' ? 'active' : ''}" data-cat="all" type="button">
          <span class="left"><span>❖</span><span>All Commands</span></span>
          <span class="sidebar-count">${ALL_COMMANDS.length}</span>
        </button>
      </div>
      <div class="sidebar-group">
        <div class="sidebar-heading">Categories</div>
        ${items}
      </div>
    `;

    sb.querySelectorAll('.sidebar-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.cat;
        renderSidebar();
        renderCommands();
      });
    });
  }

  // Docs Commands Grid
  function renderCommands() {
    const grid = $('cmdGrid');
    const banner = $('catBanner');
    const countEl = $('resultCount');
    if (!grid || !banner) return;

    const q = state.search.trim().toLowerCase();
    const filtered = ALL_COMMANDS.filter((cmd) => {
      if (state.category !== 'all' && cmd.catKey !== state.category) return false;
      if (!matchesPermFilter(cmd.perm, state.perm)) return false;
      if (!q) return true;
      return (
        cmd.name.toLowerCase().includes(q) ||
        cmd.desc.toLowerCase().includes(q) ||
        cmd.usage.toLowerCase().includes(q) ||
        cmd.slash.toLowerCase().includes(q) ||
        cmd.perm.toLowerCase().includes(q) ||
        cmd.catLabel.toLowerCase().includes(q) ||
        (cmd.aliases || []).some((a) => a.toLowerCase().includes(q))
      );
    });

    if (state.category === 'all') {
      banner.innerHTML = `
        <div>
          <h3>❖ All Commands</h3>
          <p>Showing every command across all ${Object.keys(DATA.categories).length} modules — toggle between prefix and slash syntax anytime.</p>
        </div>
        <span class="tag crimson">${ALL_COMMANDS.length} Total</span>
      `;
    } else {
      const c = DATA.categories[state.category];
      banner.innerHTML = `
        <div>
          <h3>${esc(c.icon)} ${esc(c.label)}</h3>
          <p>${esc(c.desc)}</p>
        </div>
        <span class="tag crimson">${c.commands.length} Commands</span>
      `;
    }

    if (countEl) {
      countEl.textContent = `${filtered.length} command${filtered.length === 1 ? '' : 's'}`;
    }

    grid.scrollTop = 0;

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <div style="font-size:1.8rem;margin-bottom:8px;">⌕</div>
          <p><strong>No matching commands found.</strong></p>
          <p style="font-size:0.84rem;margin-top:4px;">Try clearing your search or switching the permission filter.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((cmd, idx) => {
        const syntax = state.syntax === 'slash' ? cmd.slash : cmd.usage;
        const pCls = getPermClass(cmd.perm);
        const aliasText = cmd.aliases?.length ? cmd.aliases.slice(0, 3).join(', ') : 'None';
        return `
          <article class="cmd-card" data-cmd-idx="${idx}">
            <div class="cmd-top">
              <span class="cmd-name">${state.syntax === 'slash' ? esc(cmd.slash) : `!${esc(cmd.name)}`}</span>
              <span class="cmd-cat-badge">${esc(cmd.catLabel)}</span>
            </div>
            <p class="cmd-desc">${esc(cmd.desc)}</p>
            <div class="cmd-syntax">
              <code>${esc(syntax)}</code>
              <button class="copy-btn" data-copy="${esc(syntax)}" type="button">Copy</button>
            </div>
            <div class="cmd-meta">
              <span class="perm-badge ${pCls}">${esc(cmd.perm)}</span>
              <span title="Aliases">Aliases: ${esc(aliasText)}</span>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        copyText(btn.dataset.copy, btn);
      });
    });

    grid.querySelectorAll('.cmd-card').forEach((card) => {
      card.addEventListener('click', () => {
        const cmd = filtered[Number(card.dataset.cmdIdx)];
        if (cmd) openCommandModal(cmd);
      });
    });
  }

  // Toolbar Listeners
  $('docSearch')?.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderCommands();
  });

  document.querySelectorAll('#syntaxToggle button').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#syntaxToggle button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.syntax = btn.dataset.mode;
      renderCommands();
    });
  });

  document.querySelectorAll('#permFilters .pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#permFilters .pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.perm = pill.dataset.perm;
      renderCommands();
    });
  });

  // Command Detail Modal
  const cmdModal = $('cmdModal');
  function openCommandModal(cmd) {
    $('modalCat').textContent = `${cmd.catIcon} ${cmd.catLabel}`;
    $('modalTitle').textContent = `!${cmd.name}`;
    $('modalDesc').textContent = cmd.desc;
    $('modalPrefix').textContent = cmd.usage;
    $('modalSlash').textContent = cmd.slash;
    $('modalPerm').textContent = cmd.perm;
    $('modalAliases').textContent = cmd.aliases?.length ? cmd.aliases.join(', ') : 'None';
    cmdModal.classList.add('open');
  }
  function closeCommandModal() { cmdModal.classList.remove('open'); }
  $('closeCmdModal')?.addEventListener('click', closeCommandModal);
  cmdModal?.addEventListener('click', (e) => { if (e.target === cmdModal) closeCommandModal(); });
  cmdModal?.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = $(btn.dataset.copyTarget);
      if (target) copyText(target.textContent, btn);
    });
  });

  // Quick Search Modal (Ctrl+K or /)
  const quickModal = $('quickModal');
  const quickInput = $('quickSearchInput');
  const quickResults = $('quickResults');

  function renderQuickResults(query) {
    const q = String(query || '').trim().toLowerCase();
    const list = ALL_COMMANDS.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.catLabel.toLowerCase().includes(q) ||
        (c.aliases || []).some((a) => a.toLowerCase().includes(q))
      );
    }).slice(0, 12);

    if (!list.length) {
      quickResults.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-dim);font-size:0.86rem;">No commands match "${esc(q)}"</div>`;
      return;
    }

    quickResults.innerHTML = list
      .map(
        (c, i) => `
      <button class="quick-item" data-qi="${i}" type="button">
        <div>
          <b>!${esc(c.name)}</b>
          <span>${esc(c.desc)}</span>
        </div>
        <span class="cmd-cat-badge">${esc(c.catLabel)}</span>
      </button>`
      )
      .join('');

    quickResults.querySelectorAll('.quick-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = list[Number(btn.dataset.qi)];
        closeQuickModal();
        if (chosen) {
          state.category = chosen.catKey;
          state.search = '';
          $('docSearch').value = '';
          renderSidebar();
          renderCommands();
          document.querySelector('#docs')?.scrollIntoView({ behavior: 'smooth' });
          setTimeout(() => openCommandModal(chosen), 260);
        }
      });
    });
  }

  function openQuickModal() {
    quickModal.classList.add('open');
    quickInput.value = '';
    renderQuickResults('');
    setTimeout(() => quickInput.focus(), 40);
  }
  function closeQuickModal() { quickModal.classList.remove('open'); }

  $('openQuickSearch')?.addEventListener('click', openQuickModal);
  $('closeQuickModal')?.addEventListener('click', closeQuickModal);
  quickModal?.addEventListener('click', (e) => { if (e.target === quickModal) closeQuickModal(); });
  quickInput?.addEventListener('input', (e) => renderQuickResults(e.target.value));

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openQuickModal();
    } else if (e.key === 'Escape') {
      closeQuickModal();
      closeCommandModal();
    }
  });

  // Self-Managed Audio Engine Highlights
  const audioEngineGrid = $('audioEngineGrid');
  if (audioEngineGrid && DATA.audioHighlights) {
    audioEngineGrid.innerHTML = DATA.audioHighlights
      .map(
        (h) => `
      <article class="engine-card">
        <div class="engine-top">
          <div class="bento-icon" style="width:36px;height:36px;font-size:1rem;">${esc(h.icon)}</div>
          <span class="engine-badge">${esc(h.badge)}</span>
        </div>
        <h3>${esc(h.title)}</h3>
        <p>${esc(h.desc)}</p>
      </article>`
      )
      .join('');
  }

  // Audio Filter Studio Grid
  const filterGrid = $('filterGrid');
  if (filterGrid) {
    filterGrid.innerHTML = DATA.filters
      .map(
        (fx) => `
      <div class="fx-card" data-fx="${esc(fx.cmd)}" role="button" tabindex="0">
        <div class="fx-name">
          <span>${esc(fx.name)}</span>
          <span style="color:var(--accent-bright);font-size:0.85rem;">${esc(fx.icon)}</span>
        </div>
        <div class="fx-desc">${esc(fx.desc)}</div>
        <div class="fx-cmd">${esc(fx.cmd)}</div>
      </div>`
      )
      .join('');

    filterGrid.querySelectorAll('.fx-card').forEach((card) => {
      card.addEventListener('click', () => copyText(card.dataset.fx));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          copyText(card.dataset.fx);
        }
      });
    });
  }

  // Setup Guides
  function renderGuides() {
    const tabsEl = $('guideTabs');
    const panelEl = $('guidePanel');
    if (!tabsEl || !panelEl) return;

    tabsEl.innerHTML = DATA.guides
      .map(
        (g) => `<button class="pill ${state.guide === g.id ? 'active' : ''}" data-guide="${esc(g.id)}" type="button">${esc(g.label)}</button>`
      )
      .join('');

    const current = DATA.guides.find((g) => g.id === state.guide) || DATA.guides[0];
    panelEl.innerHTML = `
      <h3 style="font-family:'Space Grotesk',sans-serif;font-size:1.45rem;margin-bottom:6px;">${esc(current.title)}</h3>
      <p style="color:var(--text-muted);font-size:0.92rem;">${esc(current.intro)}</p>
      <div class="guide-steps">
        ${current.steps
          .map(
            (s, i) => `
          <div class="step-card">
            <div class="step-num">${i + 1}</div>
            <h4>${esc(s.title)}</h4>
            <p>${esc(s.desc)}</p>
            <code>${esc(s.code)}</code>
          </div>`
          )
          .join('')}
      </div>
    `;

    tabsEl.querySelectorAll('.pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.guide = btn.dataset.guide;
        renderGuides();
      });
    });
  }

  // FAQ Accordion
  const faqList = $('faqList');
  if (faqList) {
    faqList.innerHTML = DATA.faqs
      .map(
        (f, i) => `
      <div class="faq-item ${i === 0 ? 'open' : ''}">
        <button class="faq-q" type="button">
          <span>${esc(f.q)}</span>
          <span class="chev">+</span>
        </button>
        <div class="faq-a">
          <div class="faq-a-inner">${f.a}</div>
        </div>
      </div>`
      )
      .join('');

    faqList.querySelectorAll('.faq-item').forEach((item) => {
      const answer = item.querySelector('.faq-a');
      if (item.classList.contains('open')) {
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
      item.querySelector('.faq-q').addEventListener('click', () => {
        const isOpen = item.classList.toggle('open');
        answer.style.maxHeight = isOpen ? `${answer.scrollHeight}px` : '0px';
      });
    });
  }

  // Scroll Reveal Observer (low threshold so tall sections always reveal reliably)
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.02, rootMargin: '0px 0px -20px 0px' }
  );
  document.querySelectorAll('.reveal').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 1.1) el.classList.add('visible');
    else io.observe(el);
  });

  // Ambient Crimson Ember Particles Canvas
  const canvas = $('emberCanvas');
  if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    const count = Math.min(48, Math.floor((w * h) / 28000));
    const embers = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.9 + 0.6,
      vy: -(Math.random() * 0.45 + 0.18),
      vx: (Math.random() - 0.5) * 0.25,
      a: Math.random() * 0.55 + 0.2,
    }));

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const p of embers) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 59, 92, ${p.a})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff1744';
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  // Initial Render
  renderSidebar();
  renderCommands();
  renderGuides();
})();
