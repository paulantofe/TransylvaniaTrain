import QRCode from 'qrcode';
import { AppError } from '../errors/app-error.js';

export async function generateQrSvg(value: string) {
  if (!value.trim()) {
    throw new AppError('QR code content is required.', 400);
  }

  return QRCode.toString(value, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 1,
    color: {
      dark: '#172033',
      light: '#FFFFFF',
    },
  });
}
