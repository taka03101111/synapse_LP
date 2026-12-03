// 法人AI環境: laptop carousel (buttons, tabs, swipe, keyboard arrows)
    (() => {
      const root = document.getElementById('feature-carousel');
      if (!root) return;
      const slides = [...root.querySelectorAll('.lap-slide')];
      const tabs = [...root.querySelectorAll('.lap-tab')];
      const captions = [...root.querySelectorAll('.lap-caption')];
      const n = slides.length;
      let active = 0;
      function show(index) {
        active = (index + n) % n;
        slides.forEach((slide, i) => {
          const d = (i - active + n) % n;
          const pos = d === 0 ? 'center' : d === 1 ? 'right' : d === n - 1 ? 'left' : 'hidden';
          slide.dataset.pos = pos;
          slide.toggleAttribute('inert', pos !== 'center');
          slide.setAttribute('aria-hidden', pos === 'center' ? 'false' : 'true');
        });
        tabs.forEach((tab, i) => { tab.classList.toggle('is-active', i === active); tab.setAttribute('aria-pressed', String(i === active)); });
        captions.forEach((caption, i) => { caption.hidden = i !== active; });
      }
      root.querySelector('.lap-prev').addEventListener('click', () => show(active - 1));
      root.querySelector('.lap-next').addEventListener('click', () => show(active + 1));
      tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i)));
      // A side laptop moves to the centre instead of opening the zoom dialog.
      slides.forEach((slide, i) => slide.addEventListener('click', event => {
        if (slide.dataset.pos !== 'center' || swiped) { event.stopPropagation(); event.preventDefault(); if (!swiped) show(i); }
      }, true));
      // Inert side slides ignore clicks, so catch them on the stage by position.
      const stage = root.querySelector('.lap-stage');
      stage.addEventListener('click', event => {
        if (swiped || event.target.closest('.lap-nav,.lap-slide[data-pos="center"]')) return;
        const centre = slides[active].getBoundingClientRect();
        if (event.clientX < centre.left) show(active - 1); else if (event.clientX > centre.right) show(active + 1);
      });
      let startX = 0, startY = 0, tracking = false, swiped = false;
      stage.addEventListener('pointerdown', event => { tracking = true; swiped = false; startX = event.clientX; startY = event.clientY; });
      stage.addEventListener('pointerup', event => {
        if (!tracking) return; tracking = false;
        const dx = event.clientX - startX, dy = event.clientY - startY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = true; show(active + (dx < 0 ? 1 : -1)); setTimeout(() => { swiped = false; }, 0); }
      });
      stage.addEventListener('pointercancel', () => { tracking = false; });
      root.addEventListener('keydown', event => {
        if (event.target.closest('input,textarea')) return;
        if (event.key === 'ArrowLeft') { event.preventDefault(); show(active - 1); }
        if (event.key === 'ArrowRight') { event.preventDefault(); show(active + 1); }
      });
      const cycle = root.querySelector('.lap-cycle');
      const motion = matchMedia('(prefers-reduced-motion: reduce)');
      let automatic = !motion.matches;
      let visible = false;
      let timer;
      function schedule() {
        clearTimeout(timer);
        cycle.textContent = automatic ? '自動切替を停止' : '自動切替を再開';
        const reading = root.matches(':hover,:focus-within') && document.activeElement !== cycle;
        root.querySelector('.lap-captions').setAttribute('aria-live', automatic && visible && !reading ? 'off' : 'polite');
        if (!automatic || !visible || document.hidden || reading || document.querySelector('#screen-dialog[open]')) return;
        timer = setTimeout(() => { show(active + 1); schedule(); }, 6500);
      }
      cycle.addEventListener('click', () => { automatic = !automatic; schedule(); });
      root.addEventListener('pointerenter', schedule);
      root.addEventListener('pointerleave', schedule);
      root.addEventListener('focusin', schedule);
      root.addEventListener('focusout', () => requestAnimationFrame(schedule));
      motion.addEventListener('change', () => { automatic = !motion.matches; schedule(); });
      document.addEventListener('visibilitychange',schedule);
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        schedule();
      }, {threshold:.35}).observe(stage);
      schedule();
      show(0);
    })();
    (() => {
      const dialog = document.getElementById('screen-dialog');
      const title = document.getElementById('screen-dialog-title');
      const image = document.getElementById('screen-dialog-image');
      const original = document.getElementById('screen-original');
      let sourceButton;
      let previousOverflow;
      document.querySelectorAll('.screen-button').forEach(button => {
        button.addEventListener('click', () => {
          sourceButton = button;
          const source = button.querySelector('img');
          image.src = button.dataset.full || source.src;
          image.alt = source.alt;
          original.href = image.src;
          title.textContent = button.dataset.screenTitle;
          previousOverflow = document.body.style.overflow;
          document.body.style.overflow = 'hidden';
          dialog.showModal();
        });
      });
      dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', event => {
        const bounds = dialog.getBoundingClientRect();
        if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
      });
      dialog.addEventListener('close', () => {
        document.body.style.overflow = previousOverflow || '';
        sourceButton?.focus({preventScroll:true});
      });
    })();

