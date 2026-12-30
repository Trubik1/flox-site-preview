/* Mount using defer, or run this after #editBar exists. Does not read or save site data. */
(() => {
  const toolbar = document.getElementById('editBar');
  if (!toolbar) return;
  const sync = () => document.documentElement.style.setProperty(
    '--flox-owner-bar-height', Math.ceil(toolbar.getBoundingClientRect().height) + 'px'
  );
  sync();
  if ('ResizeObserver' in window) {
    new ResizeObserver(sync).observe(toolbar);
  } else {
    addEventListener('resize', sync, {passive:true});
    new MutationObserver(sync).observe(toolbar, {
      childList:true, subtree:true, attributes:true, characterData:true
    });
  }
})();
