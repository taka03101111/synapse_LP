(() => {
  const features = document.querySelector('[data-features]');
  if (!features) return;
  const panels = Array.from(features.querySelectorAll('[data-feature]'));
  const menu = features.querySelector('.lp-feature-menu');
  const buttons = panels.map((panel, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    panel.id = 'feature-panel-' + (index + 1);
    button.textContent = panel.dataset.feature;
    button.setAttribute('aria-controls', panel.id);
    button.addEventListener('click', () => select(index));
    menu.appendChild(button);
    return button;
  });
  function select(activeIndex) {
    panels.forEach((panel, index) => {
      const active = index === activeIndex;
      panel.hidden = !active;
      buttons[index].setAttribute('aria-pressed', String(active));
    });
  }
  select(0);
  menu.hidden = false;
})();
