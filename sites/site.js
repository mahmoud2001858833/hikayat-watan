(function () {
  'use strict';
  const b = document.querySelector('[data-share]'), m = document.querySelector('.st-msg');
  if (b) b.addEventListener('click', async () => {
    const url = document.querySelector('link[rel=canonical]').href, title = document.querySelector('h1').textContent;
    try {
      if (navigator.share) { await navigator.share({ title: title + ' | حكاية وطن', url }); return; }
      await navigator.clipboard.writeText(url); m.textContent = 'نُسخ رابط الصفحة.';
    } catch (e) { if (e.name !== 'AbortError') m.textContent = 'تعذّرت المشاركة. انسخ الرابط من شريط العنوان.'; }
  });
})();
