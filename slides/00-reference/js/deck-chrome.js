/* js/deck-chrome.js — the hex logo in the top-right corner of every slide.
 * Dark slides (.dark-slide: outline, section titles) get the borderless hex;
 * white content slides get the bordered hex. The title slide shows its own large hex.
 *
 * The hex is positioned by CSS (theme/deck.scss, img.corner-hex) in the corner of the
 * fixed 1280x720 slide box, so it keeps the same relation to the heading in any window
 * shape, on a projector and in the PDF.
 */
(function () {
  'use strict';
  function addHexes() {
    document.querySelectorAll('.reveal .slides > section').forEach(function (s) {
      if (s.classList.contains('title-hero') || s.querySelector(':scope > img.corner-hex')) return;
      var img = document.createElement('img');
      img.className = 'corner-hex';
      img.alt = '';
      img.src = s.classList.contains('dark-slide') ? 'img/course_hex_noborder.svg' : 'img/course_hex.svg';
      s.appendChild(img);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addHexes); else addHexes();
})();
