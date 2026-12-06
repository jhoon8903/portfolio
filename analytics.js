(() => {
  if (location.hostname !== 'jhoon8903.github.io') return;
  if (new URLSearchParams(location.search).has('print')) return;

  const measurementId = 'G-H5QT50F0J2';
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  window.trackPortfolioEvent = (name, params) => gtag('event', name, params);

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-document]');
    if (!link) return;
    const action = link.hasAttribute('download') ? 'download' : 'open';
    window.trackPortfolioEvent('portfolio_document', {
      document_id: link.dataset.document,
      document_action: action,
    });
  });
  gtag('js', new Date());
  gtag('config', measurementId);

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(script);
})();
