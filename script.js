// Scroll zoom for the chapel photo.
// While the .zoom section is pinned on screen, scrolling:
//   1. grows the photo from a framed card to full screen,
//   2. slowly zooms toward the cross and the mountains,
//   3. darkens the bottom and fades in the verse.
// People who turn off motion in their device settings see the finished still image.
(function () {
  var section = document.querySelector('.zoom');
  if (!section) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var queued = false;

  function set(frame, zoom, shade, verse) {
    var s = section.style;
    s.setProperty('--frame', frame.toFixed(4));
    s.setProperty('--zoom', zoom.toFixed(4));
    s.setProperty('--shade', shade.toFixed(4));
    s.setProperty('--verse', verse.toFixed(4));
  }

  function update() {
    queued = false;
    if (reduceMotion.matches) { set(0, 1.15, 1, 1); return; }

    var scrollable = section.offsetHeight - window.innerHeight;
    var p = scrollable > 0 ? clamp(-section.getBoundingClientRect().top / scrollable) : 1;

    var frame = 1 - easeOut(clamp(p / 0.35));               // 0%-35%: card grows to full screen
    var zoom = 1 + 0.5 * easeOut(clamp((p - 0.15) / 0.85)); // 15%-100%: zoom in up to 1.5x
    var shade = clamp((p - 0.4) / 0.3);                     // 40%-70%: bottom darkens
    var verse = easeOut(clamp((p - 0.5) / 0.25));           // 50%-75%: verse fades up
    set(frame, zoom, shade, verse);
  }

  function queue() {
    if (!queued) { queued = true; window.requestAnimationFrame(update); }
  }

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', queue);
  update();
})();
