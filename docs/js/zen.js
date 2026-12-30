// Modo zen: solo las grillas, compactas. No cambia el estado de las pistas, así que al salir todo vuelve.
const Zen = {
  poner(v) {
    document.body.classList.toggle('zen', v);
    if (!v) App.views.forEach(x => x.element.classList.remove('zen-abierta'));
    App.views.forEach(x => x.render());
  },
    valor() { return document.body.classList.contains('zen') ? 1 : 0 },
  alternar() { this.poner(!document.body.classList.contains('zen')); },
  init() {
    const salir = document.createElement('button');
    salir.id = 'zen-salir';
    salir.textContent = '✕ zen';
    salir.title = 'Salir del modo zen (Alt+Z o Esc)';
    salir.onclick = () => this.poner(false);
    document.body.append(salir);
    document.getElementById('zen-btn').onclick = () => this.alternar();
    document.addEventListener('keydown', e => {
      const escribiendo = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
      if (e.altKey && !e.ctrlKey && e.code === 'KeyZ') { e.preventDefault(); e.stopPropagation(); this.alternar(); }
      else if (e.key === 'Escape' && !escribiendo && !KeyboardManager.armado) this.poner(false);
    }, true);
  }
};
