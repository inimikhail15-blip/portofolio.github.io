/* Portfolio interactions: theme toggle, mobile drawer, GitHub repo loader, project filters, dialog, and WhatsApp/clipboard contact actions */

(function () {
  'use strict';

  const THEME_KEY = 'mikhail-theme';
  const GITHUB_USER = 'inimikhail15-blip';
  const WHATSAPP_NUMBER = '6285177581380';
  const WHATSAPP_DISPLAY = '+62 851-7758-1380';

  // 1. Theme toggle (Dark Armor default / Light Stone)
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');

  function applyTheme(theme) {
    const isLight = theme === 'light';
    if (isLight) {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    if (themeBtn && themeLabel) {
      themeBtn.setAttribute('aria-pressed', String(isLight));
      themeBtn.setAttribute('aria-label', isLight ? 'Switch to dark armor theme' : 'Switch to light stone theme');
      themeLabel.textContent = isLight ? 'Dark' : 'Light';
    }
  }

  applyTheme(localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  // 2. Mobile navigation drawer with Escape + focus management
  const menuBtn = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-nav');

  function setDrawerOpen(open) {
    if (!menuBtn || !mobileDrawer) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.hidden = !open;
  }

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', function () {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        setDrawerOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        menuBtn.focus();
      }
    });
  }

  // 3. Build notes modal dialog (native <dialog> handles Escape + focus trap)
  const notesDialog = document.getElementById('notes-dialog');
  const openNotesBtn = document.getElementById('open-notes-btn');
  const closeNotesBtn = document.getElementById('close-notes-btn');

  if (notesDialog && openNotesBtn && closeNotesBtn) {
    openNotesBtn.addEventListener('click', function () {
      if (typeof notesDialog.showModal === 'function') {
        notesDialog.showModal();
      } else {
        notesDialog.setAttribute('open', '');
      }
    });

    closeNotesBtn.addEventListener('click', function () {
      if (typeof notesDialog.close === 'function') {
        notesDialog.close();
      } else {
        notesDialog.removeAttribute('open');
      }
      openNotesBtn.focus();
    });

    notesDialog.addEventListener('click', function (e) {
      if (e.target === notesDialog && typeof notesDialog.close === 'function') {
        notesDialog.close();
      }
    });
  }

  // 4. GitHub repository loader + working category filter
  const workGrid = document.getElementById('work-grid');
  const repoState = document.getElementById('repo-state');
  const repoStateTitle = document.getElementById('repo-state-title');
  const repoStateDesc = document.getElementById('repo-state-desc');
  const repoRetry = document.getElementById('repo-retry');
  const filterBtns = document.querySelectorAll('.filter-btn');
  let activeFilter = 'all';

  function applyFilter(filter) {
    activeFilter = filter;
    filterBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter));
    });

    if (!workGrid) return;
    const cards = workGrid.querySelectorAll('.work-card');
    let visibleCount = 0;
    cards.forEach(function (card) {
      const matches = filter === 'all' || card.dataset.category === filter;
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    if (repoState && repoStateTitle && repoStateDesc) {
      if (visibleCount === 0 && filter === 'github' && repoRetry && repoRetry.hidden) {
        repoState.hidden = false;
        repoState.classList.remove('state-box--error');
        repoStateTitle.textContent = 'No public GitHub repositories found yet.';
        repoStateDesc.textContent = 'Switch to "All" to view placeholder project slots, or check github.com/' + GITHUB_USER + '.';
      } else if (visibleCount > 0 && repoRetry && repoRetry.hidden && repoState.dataset.loaded === 'true') {
        repoState.hidden = true;
      }
    }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.dataset.filter || 'all');
    });
  });

  function createRepoCard(repo) {
    const article = document.createElement('article');
    article.className = 'work-card';
    article.dataset.category = 'github';

    const top = document.createElement('div');
    const head = document.createElement('div');
    head.className = 'work-card-head';

    const title = document.createElement('h3');
    title.textContent = repo.name;

    const lang = document.createElement('span');
    lang.className = 'tag';
    lang.textContent = repo.language || 'Code';

    head.appendChild(title);
    head.appendChild(lang);

    const desc = document.createElement('p');
    desc.textContent = repo.description || 'Public repository on GitHub (no description added yet).';

    top.appendChild(head);
    top.appendChild(desc);

    const foot = document.createElement('div');
    foot.className = 'work-card-foot';

    const updated = document.createElement('span');
    updated.className = 'meta-text';
    const d = new Date(repo.updated_at);
    updated.textContent = 'Updated ' + d.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });

    const link = document.createElement('a');
    link.className = 'text-link';
    link.href = repo.html_url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'View repo';

    foot.appendChild(updated);
    foot.appendChild(link);

    article.appendChild(top);
    article.appendChild(foot);
    return article;
  }

  async function loadRepos() {
    if (!workGrid || !repoState || !repoStateTitle || !repoStateDesc || !repoRetry) return;

    repoState.hidden = false;
    repoState.dataset.loaded = 'false';
    repoState.classList.remove('state-box--error');
    repoStateTitle.textContent = 'Loading public repositories...';
    repoStateDesc.textContent = 'Checking github.com/' + GITHUB_USER;
    repoRetry.hidden = true;

    // Remove previous fetched cards before retry
    workGrid.querySelectorAll('[data-category="github"]').forEach(function (el) {
      el.remove();
    });

    try {
      const res = await fetch('https://api.github.com/users/' + GITHUB_USER + '/repos?sort=updated&per_page=4');
      if (!res.ok) {
        throw new Error('GitHub API returned HTTP ' + res.status);
      }
      const repos = await res.json();
      const nonForks = Array.isArray(repos) ? repos.filter(function (r) { return !r.fork; }) : [];

      if (nonForks.length === 0) {
        repoState.dataset.loaded = 'true';
        repoStateTitle.textContent = 'No public GitHub repositories published yet.';
        repoStateDesc.textContent = 'Placeholder slots below are ready for upcoming builds.';
        applyFilter(activeFilter);
        return;
      }

      const firstSlot = workGrid.querySelector('[data-slot="placeholder"]');
      nonForks.forEach(function (repo) {
        const card = createRepoCard(repo);
        if (firstSlot) {
          workGrid.insertBefore(card, firstSlot);
        } else {
          workGrid.appendChild(card);
        }
      });

      repoState.dataset.loaded = 'true';
      repoState.hidden = true;
      applyFilter(activeFilter);
    } catch (err) {
      repoState.hidden = false;
      repoState.classList.add('state-box--error');
      repoStateTitle.textContent = 'Could not load GitHub repositories right now.';
      repoStateDesc.textContent = err && err.message ? err.message + '. Placeholder slots remain visible below.' : 'Network unavailable.';
      repoRetry.hidden = false;
      applyFilter(activeFilter);
    }
  }

  if (repoRetry) {
    repoRetry.addEventListener('click', loadRepos);
  }
  if (workGrid) {
    loadRepos();
  }

  // 5. Contact helpers: Copy WhatsApp number & validated inquiry form
  const copyWaBtn = document.getElementById('copy-wa-btn');
  if (copyWaBtn) {
    copyWaBtn.addEventListener('click', async function () {
      try {
        await navigator.clipboard.writeText(WHATSAPP_DISPLAY);
        copyWaBtn.textContent = 'Copied';
        setTimeout(function () {
          copyWaBtn.textContent = 'Copy number';
        }, 2000);
      } catch (_err) {
        copyWaBtn.textContent = WHATSAPP_DISPLAY;
      }
    });
  }

  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const copyMsgBtn = document.getElementById('copy-msg-btn');

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errEl = document.getElementById(errorId);
    if (!input || !errEl) return;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', errorId);
      errEl.textContent = message;
      errEl.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      errEl.textContent = '';
      errEl.hidden = true;
    }
  }

  function validateForm() {
    const nameInput = document.getElementById('sender-name');
    const topicInput = document.getElementById('sender-topic');
    const msgInput = document.getElementById('sender-message');
    if (!nameInput || !topicInput || !msgInput) return null;

    const name = nameInput.value.trim();
    const topic = topicInput.value.trim();
    const message = msgInput.value.trim();

    setFieldError('sender-name', 'sender-name-error', name ? '' : 'Please enter your name.');
    setFieldError('sender-topic', 'sender-topic-error', topic ? '' : 'Please enter a short topic.');
    setFieldError('sender-message', 'sender-message-error', message.length >= 5 ? '' : 'Please write a message of at least 5 characters.');

    const invalid = [
      !name && nameInput,
      !topic && topicInput,
      message.length < 5 && msgInput
    ].filter(Boolean);

    if (invalid.length > 0) {
      if (formStatus) {
        formStatus.hidden = false;
        formStatus.className = 'form-status form-status--error';
        formStatus.textContent = 'Please fix the ' + invalid.length + ' highlighted field(s) before continuing.';
      }
      invalid[0].focus();
      return null;
    }

    return {
      name: name,
      topic: topic,
      message: message,
      composed: 'Hi Mikhail, I am ' + name + ' (' + topic + ').\n\n' + message
    };
  }

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const data = validateForm();
      if (!data) return;

      const waUrl = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(data.composed);
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      if (formStatus) {
        formStatus.hidden = false;
        formStatus.className = 'form-status form-status--ok';
        formStatus.textContent = 'Opened WhatsApp in a new tab with your message pre-filled.';
      }
    });
  }

  if (copyMsgBtn) {
    copyMsgBtn.addEventListener('click', async function () {
      const data = validateForm();
      if (!data) return;

      try {
        await navigator.clipboard.writeText(data.composed);
        if (formStatus) {
          formStatus.hidden = false;
          formStatus.className = 'form-status form-status--ok';
          formStatus.textContent = 'Message copied to clipboard.';
        }
      } catch (_err) {
        if (formStatus) {
          formStatus.hidden = false;
          formStatus.className = 'form-status form-status--error';
          formStatus.textContent = 'Clipboard permission blocked. Use "Send via WhatsApp" instead.';
        }
      }
    });
  }
})();
