/* Story Model Car – galerie photo (agrandissement + défilement)
   Utilisation : ajouter data-gallery="photo1.jpg|photo2.jpg|photo3.jpg" sur l'image (ou le bloc) cliquable.
   Ajouter <script src="lightbox.js" defer></script> avant </body>. */
(function () {
  var css = '' +
    '[data-gallery]{cursor:zoom-in;transition:filter .15s}' +
    '[data-gallery]:hover{filter:brightness(.92)}' +
    '[data-gallery]:focus-visible{outline:3px solid #C8161F;outline-offset:3px}' +
    '.lb{position:fixed;inset:0;z-index:1000;background:rgba(10,10,12,.92);display:none;flex-direction:column;align-items:center;justify-content:center;padding:56px 12px 24px}' +
    '.lb.open{display:flex}' +
    '.lb-stage{position:relative;width:100%;flex:1;display:flex;align-items:center;justify-content:center;min-height:0;touch-action:pan-y;user-select:none}' +
    '.lb-img{max-width:min(94vw,1400px);max-height:100%;object-fit:contain;border-radius:6px;opacity:1;transition:opacity .18s;-webkit-user-drag:none}' +
    '.lb-img.fade{opacity:0}' +
    '.lb-err{color:#fff;font:500 16px Inter,sans-serif;display:none;text-align:center;padding:24px}' +
    '.lb-cap{color:#EDEAE3;font:500 15px Inter,sans-serif;text-align:center;margin-top:12px;min-height:22px}' +
    '.lb-count{position:absolute;top:16px;left:16px;color:#fff;font:600 14px Inter,sans-serif;background:rgba(255,255,255,.14);padding:6px 12px;border-radius:999px}' +
    '.lb-btn{position:absolute;background:rgba(255,255,255,.14);color:#fff;border:0;width:48px;height:48px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}' +
    '.lb-btn:hover{background:#C8161F}' +
    '.lb-btn:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '.lb-btn svg{width:24px;height:24px;stroke:#fff;fill:none;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}' +
    '.lb-close{top:10px;right:12px}' +
    '.lb-prev{left:12px;top:50%;margin-top:-24px}' +
    '.lb-next{right:12px;top:50%;margin-top:-24px}' +
    '.lb.single .lb-prev,.lb.single .lb-next,.lb.single .lb-count{display:none}' +
    '@media (max-width:640px){.lb-prev,.lb-next{width:40px;height:40px;margin-top:-20px;background:rgba(0,0,0,.45)}.lb{padding:56px 0 16px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var svg = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var box = document.createElement('div');
  box.className = 'lb';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Galerie photo');
  box.innerHTML =
    '<div class="lb-count" aria-live="polite"></div>' +
    '<button class="lb-btn lb-close" aria-label="Fermer">' + svg('M6 6l12 12M18 6L6 18') + '</button>' +
    '<div class="lb-stage">' +
      '<button class="lb-btn lb-prev" aria-label="Photo précédente">' + svg('M15 5l-7 7 7 7') + '</button>' +
      '<img class="lb-img" alt="">' +
      '<div class="lb-err">Photo introuvable. Vérifiez le nom du fichier.</div>' +
      '<button class="lb-btn lb-next" aria-label="Photo suivante">' + svg('M9 5l7 7-7 7') + '</button>' +
    '</div>' +
    '<div class="lb-cap"></div>';
  document.body.appendChild(box);

  var img = box.querySelector('.lb-img'), err = box.querySelector('.lb-err'),
      cap = box.querySelector('.lb-cap'), count = box.querySelector('.lb-count'),
      stage = box.querySelector('.lb-stage'),
      bClose = box.querySelector('.lb-close'), bPrev = box.querySelector('.lb-prev'), bNext = box.querySelector('.lb-next');
  var list = [], idx = 0, caption = '', opener = null;

  function url(p) { p = p.trim(); return /%[0-9A-Fa-f]{2}/.test(p) ? p : encodeURI(p); }
  function preload(i) { if (list.length > 1) { var n = new Image(); n.src = url(list[(i + list.length) % list.length]); } }

  function show(i) {
    idx = (i + list.length) % list.length;
    img.classList.add('fade'); err.style.display = 'none'; img.style.display = '';
    var src = url(list[idx]);
    img.onload = function () { img.classList.remove('fade'); };
    img.onerror = function () { img.style.display = 'none'; err.style.display = 'block'; };
    setTimeout(function () { img.src = src; img.alt = caption; }, 90);
    count.textContent = (idx + 1) + ' / ' + list.length;
    cap.textContent = caption;
    preload(idx + 1); preload(idx - 1);
  }
  function open(l, start, c, el) {
    list = l; caption = c || ''; opener = el;
    box.classList.toggle('single', l.length < 2);
    box.classList.add('open'); document.body.style.overflow = 'hidden';
    show(start || 0); bClose.focus();
  }
  function close() {
    box.classList.remove('open'); document.body.style.overflow = '';
    img.removeAttribute('src'); if (opener) opener.focus();
  }
  function next() { if (list.length > 1) show(idx + 1); }
  function prev() { if (list.length > 1) show(idx - 1); }

  bClose.addEventListener('click', close);
  bNext.addEventListener('click', function (e) { e.stopPropagation(); next(); });
  bPrev.addEventListener('click', function (e) { e.stopPropagation(); prev(); });
  box.addEventListener('click', function (e) { if (e.target === box || e.target === stage || e.target === cap) close(); });

  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') prev();
    else if (e.key === 'Tab') {
      var f = [bClose, bPrev, bNext].filter(function (b) { return b.offsetParent !== null; });
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* glisser (doigt ou souris) */
  var sx = null, moved = false;
  stage.addEventListener('pointerdown', function (e) { if (e.target.closest('.lb-btn')) return; sx = e.clientX; moved = false; });
  stage.addEventListener('pointermove', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 10) moved = true; });
  stage.addEventListener('pointerup', function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) { dx < 0 ? next() : prev(); }
  });
  stage.addEventListener('pointercancel', function () { sx = null; });
  img.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* déclencheurs */
  function bind(el) {
    var l = el.getAttribute('data-gallery').split('|').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!l.length) return;
    var c = el.getAttribute('data-caption') || el.getAttribute('alt') || '';
    el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button');
    el.setAttribute('aria-label', (c ? c + ' – ' : '') + 'agrandir (' + l.length + ' photo' + (l.length > 1 ? 's' : '') + ')');
    el.addEventListener('click', function (e) { e.preventDefault(); open(l, 0, c, el); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(l, 0, c, el); } });
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-gallery]'), bind);
})();
