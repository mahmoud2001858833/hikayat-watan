/* يسجّل التشغيل بلا إنترنت بعد اكتمال الصفحة، ثم يطلب حفظ صور المواقع ما لم يكن توفير البيانات مفعّلاً */
if ('serviceWorker' in navigator) addEventListener('load', () => setTimeout(() => {
  navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(r => {
    const c = navigator.connection; if (!(c && c.saveData) && r.active) r.active.postMessage('images');
  }).catch(() => { });
}, 1500));
