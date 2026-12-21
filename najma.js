/* نجمة — شخصية الروبوت (رسم المعلمة بخلفية شفافة، مع حركات CSS) */
(function () {
  'use strict';
  function najmaSVG(extraClass) {
    return `<div class="najma ${extraClass || ''}" aria-hidden="true">
  <div class="n-shadow"></div>
  <div class="n-float"><div class="n-body">
    <picture><source srcset="assets/img/najma/najma.webp" type="image/webp"><img class="n-img" src="assets/img/najma/najma.png" alt="" draggable="false"></picture>
    <i class="n-sparkle"></i>
    <span class="n-waves"><b></b><b></b><b></b></span>
  </div></div>
</div>`;
  }
  window.najmaSVG = najmaSVG;
})();
