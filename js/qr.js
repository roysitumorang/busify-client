import qrcode from '../vendor/qrcode/qrcode.js';

/** Draws a text as a QR code on a canvas. */
export function drawQr(canvas, text) {
  const code = qrcode(0, 'M');
  code.addData(text);
  code.make();
  const quiet = 4; // the white border that scanners need
  const size = code.getModuleCount() + 2 * quiet;
  const scale = Math.max(4, Math.ceil(480 / size));
  canvas.width = canvas.height = size * scale;
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#000';
  for (let row = 0; row < code.getModuleCount(); row++) {
    for (let column = 0; column < code.getModuleCount(); column++) {
      if (code.isDark(row, column)) context.fillRect((column + quiet) * scale, (row + quiet) * scale, scale, scale);
    }
  }
}
