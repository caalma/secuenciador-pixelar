// Dibuja solo cuando alguna grilla cambió: en reposo no pide cuadros al navegador.
var RenderLoop = {
  views: [],
  pendiente: false,

  add: function (view) {
    if (this.views.indexOf(view) === -1) {
      this.views.push(view);
      this.pedir();
    }
  },

  remove: function (view) {
    var idx = this.views.indexOf(view);
    if (idx >= 0) {
      this.views.splice(idx, 1);
    }
  },

  pedir: function () {
    if (this.pendiente) return;

    this.pendiente = true;

    var self = this;
    requestAnimationFrame(function () {
      self.pendiente = false;
      self.views.forEach(function (view) {
        if (view.dirty) {
          view.dirty = false;
          view.render();
        }
      });
    });
  }
};
