(function(){
  const STORAGE_PREFIX = 'bfcm-check-';

  function storageKey(id){ return STORAGE_PREFIX + id; }

  function getAllCheckItems(){
    return Array.from(document.querySelectorAll('input[type="checkbox"][data-check-id]'));
  }

  function restore(){
    const items = getAllCheckItems();
    items.forEach(cb => {
      try {
        const saved = localStorage.getItem(storageKey(cb.dataset.checkId));
        cb.checked = saved === '1';
      } catch(_) {}
    });
    updateProgress();
  }

  function persist(ev){
    const cb = ev.target;
    try {
      localStorage.setItem(storageKey(cb.dataset.checkId), cb.checked ? '1' : '0');
    } catch(_) {}
    updateProgress();
  }

  function updateProgress(){
    const items = getAllCheckItems();
    const total = items.length;
    const done = items.filter(cb => cb.checked).length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);

    const bar = document.getElementById('progress-bar');
    const text = document.getElementById('progress-text');
    if (bar) bar.style.width = pct + '%';
    if (text) text.textContent = `${done} of ${total} tasks completed (${pct}%)`;
  }

  function resetChecklist(){
    if (!confirm('Reset all checklist items?')) return;
    const items = getAllCheckItems();
    items.forEach(cb => {
      cb.checked = false;
      try { localStorage.removeItem(storageKey(cb.dataset.checkId)); } catch(_) {}
    });
    updateProgress();
  }

  function exportChecklist(){
    const items = getAllCheckItems();
    const lines = [];
    items.forEach(cb => {
      const label = cb.parentElement.textContent.trim();
      lines.push(`${cb.checked ? '[x]' : '[ ]'} ${label}`);
    });
    const output = `BFCM Checklist\n\n` + lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(output).then(() => alert('Checklist copied to clipboard'));
    } else {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = output;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      alert('Checklist copied to clipboard');
    }
  }

  function init(){
    const items = getAllCheckItems();
    items.forEach(cb => cb.addEventListener('change', persist));

    const resetBtn = document.getElementById('reset-checklist');
    if (resetBtn) resetBtn.addEventListener('click', resetChecklist);

    const exportBtn = document.getElementById('export-checklist');
    if (exportBtn) exportBtn.addEventListener('click', exportChecklist);

    restore();
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
