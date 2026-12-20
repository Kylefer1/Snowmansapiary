"use strict";
// Reuse the map's own scene changes so the full controls stay in sync.
for (const button of document.querySelectorAll('.solarJumps [data-control]')) {
  button.addEventListener('click', () => {
    document.getElementById(button.dataset.control).click();
    const map = document.getElementById('planetaryMap');
    map.scrollIntoView({block:'start'});
    map.focus({preventScroll:true});
  });
}
