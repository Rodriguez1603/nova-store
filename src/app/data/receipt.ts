import { formatDate } from './availability';
import { price } from './product';
import { Reservation } from './reservation.service';

export function drawReceipt(booking: Reservation): Promise<Blob | null> {
  const width = 640;
  const height = 760;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);
  ctx.scale(scale, scale);
  const font = 'Inter, "Segoe UI", system-ui, sans-serif';

  ctx.fillStyle = '#F4F6F8';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#174B5B';
  ctx.fillRect(0, 0, width, 110);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 30px ${font}`;
  ctx.fillText('NOVA Store', 40, 58);
  ctx.font = `500 16px ${font}`;
  ctx.fillText('Comprobante de reservación', 40, 86);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#263238';
  ctx.font = `600 15px ${font}`;
  ctx.fillText('Tu código de reservación', width / 2, 158);
  ctx.fillStyle = '#E8F4F4';
  ctx.strokeStyle = '#329D9C';
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.roundRect(150, 176, width - 300, 72, 14);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#174B5B';
  ctx.font = `800 34px ${font}`;
  ctx.fillText(booking.code, width / 2, 225);

  const rows: [string, string][] = [
    ['Producto', booking.title],
    ['Cantidad', String(booking.quantity)],
    ['Fecha', formatDate(booking.date)],
    ['Hora', booking.time],
    ['Lugar', 'Tienda NOVA Store'],
    ['A nombre de', booking.name],
    ['Teléfono', booking.phone],
  ];
  ctx.textAlign = 'left';
  let y = 300;
  for (const [label, value] of rows) {
    ctx.fillStyle = '#5B6B73';
    ctx.font = `500 16px ${font}`;
    ctx.fillText(label, 40, y);
    ctx.fillStyle = '#263238';
    ctx.font = `700 16px ${font}`;
    ctx.textAlign = 'right';
    ctx.fillText(fit(ctx, value, 380), width - 40, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#DCE3E6';
    ctx.fillRect(40, y + 16, width - 80, 1);
    y += 46;
  }

  ctx.fillStyle = '#E8F4F4';
  ctx.beginPath();
  ctx.roundRect(40, y, width - 80, 60, 12);
  ctx.fill();
  ctx.fillStyle = '#174B5B';
  ctx.font = `800 18px ${font}`;
  ctx.fillText('Total al recoger', 60, y + 37);
  ctx.textAlign = 'right';
  ctx.fillText(price(booking.price * booking.quantity), width - 60, y + 37);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5B6B73';
  ctx.font = `500 14px ${font}`;
  ctx.fillText('Presenta este código en caja. Pagas al recoger.', width / 2, height - 36);

  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

function fit(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text;
  while (text.length && ctx.measureText(`${text}…`).width > max) text = text.slice(0, -1);
  return `${text.trimEnd()}…`;
}
