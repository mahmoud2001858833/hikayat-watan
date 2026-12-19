/* أجنحة حكاية وطن: الصفحة التعريفية (#home)، جناح السياحة (#tour)، جناح التاريخ (#history).
   صفحة واحدة، والجناح يُختار من الرابط، فكل الروابط القديمة (#passport، #piece-…) تفتح جناح التاريخ. */
(function () {
  'use strict';
  var R = document.documentElement;
  var TOUR = { tour: 1, atlas: 1, guide: 1, tourStart: 1, twPlan: 1, twReady: 1, twWell: 1, 'tour-plan': 1, 'tour-sites': 1, 'tour-well': 1, 'tour-tools': 1 };
  function wingOf(hash) {
    var id = decodeURIComponent((hash || '').replace(/^#/, ''));
    if (!id || id === 'home') return 'home';
    if (TOUR[id] || /^(atlas|guide|at)-/.test(id)) return 'tour';
    if (id === 'history' || id === 'top') return 'history';
    var el = document.getElementById(id);
    if (el && el.closest && el.closest('#tourWing')) return 'tour';
    if (el && el.closest && el.closest('#home')) return 'home';
    return 'history'; // every other anchor (chapters, #piece-…) lives in the history wing
  }
  function apply(scroll) {
    var w = wingOf(location.hash), prev = R.getAttribute('data-wing');
    R.setAttribute('data-wing', w);
    document.querySelectorAll('.wingnav a').forEach(function (a) { a.setAttribute('aria-current', a.dataset.w === w ? 'page' : 'false'); });
    if (prev && prev !== w) window.dispatchEvent(new CustomEvent('wing:change', { detail: { wing: w } }));
    if (!scroll) return;
    var id = location.hash.slice(1), el = id && document.getElementById(id);
    // a wing link opens the wing at its top; any other link scrolls to its section once it is visible
    if (!el || id === 'home' || id === 'tour' || id === 'history') { if (prev !== w || !el) window.scrollTo(0, 0); return; }
    requestAnimationFrame(function () { el.scrollIntoView({ block: 'start' }); });
  }
  R.setAttribute('data-wing', wingOf(location.hash)); // before first paint: no flash of the wrong wing
  window.addEventListener('hashchange', function () { apply(true); });
  document.addEventListener('DOMContentLoaded', function () { apply(location.hash.length > 1); });
})();
