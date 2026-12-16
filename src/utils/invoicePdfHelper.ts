import { Platform } from 'react-native';
import { generatePDF } from 'react-native-html-to-pdf';
import Share from 'react-native-share';

export interface InvoicePdfLinePayload {
  label: string;
  amountFormatted: string;
  isNegative?: boolean;
}

export interface InvoicePdfShareInput {
  invoiceNumber: string;
  bookingId?: string;
  expertName?: string;
  category?: string;
  date?: string;
  time?: string;
  duration?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  totalFormatted: string;
  refundedFormatted?: string;
  pdfUrl?: string;
  lines: InvoicePdfLinePayload[];
}

const escapeHtml = (value?: string): string =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const buildInvoiceHtml = (input: InvoicePdfShareInput): string => {
  const detailItems: Array<[string, string]> = [
    ['Expert', input.expertName || 'Welzaa Expert'],
    ...(input.category ? [['Category', input.category] as [string, string]] : []),
    ...(input.bookingId ? [['Booking ID', input.bookingId] as [string, string]] : []),
    ...(input.date || input.time
      ? [
          [
            'Schedule',
            [input.date, input.time].filter(Boolean).join(' • '),
          ] as [string, string],
        ]
      : []),
    ...(input.duration ? [['Duration', input.duration] as [string, string]] : []),
    ...(input.paymentMethod
      ? [['Payment Method', input.paymentMethod] as [string, string]]
      : []),
  ];

  const detailRowsHtml = detailItems
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding: 7px 0; color: #64748B; font-size: 13px;">${escapeHtml(label)}</td>
          <td style="padding: 7px 0; color: #0F172A; font-size: 13px; font-weight: 600; text-align: right;">${escapeHtml(value)}</td>
        </tr>
      `,
    )
    .join('');

  const lineRowsHtml = input.lines
    .map(
      (line) => `
        <tr>
          <td style="padding: 7px 0; color: #475569; font-size: 13px;">${escapeHtml(line.label)}</td>
          <td style="padding: 7px 0; color: ${line.isNegative ? '#16A34A' : '#0F172A'}; font-size: 13px; font-weight: 600; text-align: right;">${escapeHtml(line.amountFormatted)}</td>
        </tr>
      `,
    )
    .join('');

  const refundedRowHtml = input.refundedFormatted
    ? `
      <tr>
        <td style="padding: 8px 0 0; color: #64748B; font-size: 13px;">Refunded Amount</td>
        <td style="padding: 8px 0 0; color: #16A34A; font-size: 13px; font-weight: 700; text-align: right;">${escapeHtml(input.refundedFormatted)}</td>
      </tr>
    `
    : '';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; color: #0F172A; background: #FFFFFF; }
          .header { background: #7606DC; color: #FFFFFF; padding: 28px 32px; display: flex; justify-content: space-between; align-items: center; }
          .brand { font-size: 26px; font-weight: 800; margin: 0; }
          .subtitle { font-size: 11px; letter-spacing: 1px; color: #EDE9FE; margin-top: 4px; }
          .header-right { text-align: right; }
          .inv-num { font-size: 15px; font-weight: 700; }
          .status-badge { display: inline-block; margin-top: 6px; padding: 4px 12px; border-radius: 12px; background: #DCFCE7; color: #166534; font-size: 11px; font-weight: 700; }
          .content { padding: 28px 32px; }
          .section-title { font-size: 14px; font-weight: 700; color: #0F172A; margin: 0 0 10px; }
          .card { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 12px 18px; margin-bottom: 22px; }
          table { width: 100%; border-collapse: collapse; }
          .divider { border-top: 1px solid #CBD5E1; margin: 8px 0; }
          .total-label { padding-top: 10px; font-size: 15px; font-weight: 700; color: #0F172A; }
          .total-value { padding-top: 10px; font-size: 17px; font-weight: 800; color: #7606DC; text-align: right; }
          .footer { margin-top: 36px; text-align: center; font-size: 11px; color: #94A3B8; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">Welzaa</div>
            <div class="subtitle">TAX INVOICE / PAYMENT RECEIPT</div>
          </div>
          <div class="header-right">
            <div class="inv-num">#${escapeHtml(input.invoiceNumber)}</div>
            <span class="status-badge">${escapeHtml((input.paymentStatus || 'PAID').toUpperCase())}</span>
          </div>
        </div>
        <div class="content">
          <div class="section-title">Consultation Details</div>
          <div class="card">
            <table>${detailRowsHtml}</table>
          </div>
          <div class="section-title">Payment Breakdown</div>
          <div class="card">
            <table>
              ${lineRowsHtml}
              <tr><td colspan="2"><div class="divider"></div></td></tr>
              <tr>
                <td class="total-label">Total Paid</td>
                <td class="total-value">${escapeHtml(input.totalFormatted)}</td>
              </tr>
              ${refundedRowHtml}
            </table>
          </div>
          <div class="footer">
            Thank you for choosing Welzaa &bull; This is a computer-generated invoice.
          </div>
        </div>
      </body>
    </html>
  `;
};

export const shareInvoiceAsPdf = async (
  input: InvoicePdfShareInput,
): Promise<void> => {
  const safeNum = (input.invoiceNumber || 'INVOICE').replace(
    /[^A-Za-z0-9_-]/g,
    '_',
  );
  const pdfResult = await generatePDF({
    html: buildInvoiceHtml(input),
    fileName: `Welzaa_Invoice_${safeNum}`,
    width: 595,
    height: 842,
    padding: 0,
  });

  if (!pdfResult?.filePath) {
    throw new Error('Failed to generate invoice PDF file.');
  }

  const fileUrl =
    Platform.OS === 'android' && !pdfResult.filePath.startsWith('file://')
      ? `file://${pdfResult.filePath}`
      : pdfResult.filePath;

  await Share.open({
    title: `Welzaa Invoice #${input.invoiceNumber}`,
    subject: `Welzaa Invoice #${input.invoiceNumber}`,
    url: fileUrl,
    type: 'application/pdf',
    filename: `Welzaa_Invoice_${safeNum}`,
    failOnCancel: false,
  });
};
