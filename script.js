// Tabs with linkable URLs (#about, #experience, #projects, #contact),
// keyboard support, project dialogs, and copy-email.
(() => {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const pages = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
  const ids = pages.map(p => p.id);

  function show(id, { focus = false, push = true } = {}) {
    if (!ids.includes(id)) id = ids[0];
    tabs.forEach((tab, i) => {
      const on = pages[i].id === id;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
      pages[i].hidden = !on;
      if (on && focus) tab.focus();
    });
    if (push && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(pages[i].id));
    tab.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) {
        e.preventDefault();
        show(pages[(i + d + tabs.length) % tabs.length].id, { focus: true });
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        show(pages[e.key === 'Home' ? 0 : tabs.length - 1].id, { focus: true });
      }
    });
  });

  // in-text links like "ServiceFlow" that jump to another tab
  document.querySelectorAll('[data-goto]').forEach(a =>
    a.addEventListener('click', e => { e.preventDefault(); show(a.dataset.goto); })
  );

  window.addEventListener('popstate', () => show(location.hash.slice(1), { push: false }));
  show(location.hash.slice(1), { push: false });

  // project detail dialogs
  document.querySelectorAll('[data-dialog]').forEach(btn => {
    const dlg = document.getElementById(btn.dataset.dialog);
    btn.addEventListener('click', () => dlg.showModal());
  });
  document.querySelectorAll('dialog').forEach(dlg => {
    dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
    // click on the backdrop closes
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  });

  // copy email
  const copy = document.getElementById('copy-email');
  copy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.email);
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = 'Press ⌘/Ctrl+C';
    }
    setTimeout(() => (copy.textContent = 'Copy'), 1800);
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
