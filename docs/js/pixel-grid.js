function PixelGrid(width, height, data) {
  this.width = width;
  this.height = height;

  this.data = data && data.length === width * height
    ? data
    : new Uint8Array(width * height).fill(BG);
}

PixelGrid.prototype.getLength = function () {
  return this.data.length;
};

PixelGrid.prototype.get = function (index) {
  return this.data[index];
};

PixelGrid.prototype.set = function (index, value) {
  this.data[index] = value;
};

PixelGrid.prototype.clear = function () {
  this.data.fill(BG);
};

PixelGrid.prototype.fill = function (value) {
  this.data.fill(value);
};

// los píxeles se conservan en orden de lectura; solo se pierden los que no entran
PixelGrid.prototype.resize = function (newW, newH) {
  var newData = new Uint8Array(newW * newH);
  newData.set(this.data.subarray(0, newData.length));
  this.width = newW;
  this.height = newH;
  this.data = newData;
};

PixelGrid.prototype.toJSON = function () {
  return Array.from(this.data);
};
