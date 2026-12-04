(function () {
  'use strict';

  // Apni Google Analytics 4 Measurement ID yahan daalein (example: 'G-ABC1234567')
  var GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };

  if (/^G-[A-Z0-9]{6,}$/i.test(GA_MEASUREMENT_ID) && GA_MEASUREMENT_ID !== 'G-XXXXXXXXXX') {
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
    document.head.appendChild(script);

    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID);
  }
})();
