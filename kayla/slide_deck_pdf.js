const fs = require('fs');
const path = require('path');

// Simple pure Node.js PDF generator for professional 16:9 presentation slides
class SlideDeckPdf {
  constructor(width = 960, height = 540) {
    this.width = width;
    this.height = height;
    this.pages = [];
  }

  addSlide() {
    const slide = new SlideBuilder(this.width, this.height);
    this.pages.push(slide);
    return slide;
  }

  buildBuffer() {
    let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
    const offsets = [0];

    const catalogObjId = 1;
    const pagesObjId = 2;
    const fontNormId = 3;
    const fontBoldId = 4;
    const fontItalicId = 5;

    const totalPages = this.pages.length;
    const kids = [];
    let curId = 6;
    for (let i = 0; i < totalPages; i++) {
      kids.push(curId + ' 0 R');
      curId += 2;
    }

    const objStrings = [];
    objStrings[1] = `<< /Type /Catalog /Pages ${pagesObjId} 0 R >>`;
    objStrings[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${totalPages} >>`;
    objStrings[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`;
    objStrings[4] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`;
    objStrings[5] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>`;

    curId = 6;
    for (let i = 0; i < totalPages; i++) {
      const pageId = curId;
      const streamId = curId + 1;
      const streamContent = this.pages[i].getContentStream();
      const streamLen = Buffer.byteLength(streamContent, 'latin1');

      objStrings[pageId] = `<< /Type /Page /Parent ${pagesObjId} 0 R /MediaBox [0 0 ${this.width} ${this.height}] /Resources << /Font << /F1 ${fontNormId} 0 R /F2 ${fontBoldId} 0 R /F3 ${fontItalicId} 0 R >> >> /Contents ${streamId} 0 R >>`;
      objStrings[streamId] = `<< /Length ${streamLen} >>\nstream\n${streamContent}\nendstream`;
      curId += 2;
    }

    let currentOffset = Buffer.byteLength(out, 'latin1');
    const totalObjs = objStrings.length - 1;

    for (let i = 1; i <= totalObjs; i++) {
      offsets[i] = currentOffset;
      const str = `${i} 0 obj\n${objStrings[i]}\nendobj\n`;
      out += str;
      currentOffset = Buffer.byteLength(out, 'latin1');
    }

    const startXref = currentOffset;
    out += `xref\n0 ${totalObjs + 1}\n`;
    out += '0000000000 65535 f \r\n';
    for (let i = 1; i <= totalObjs; i++) {
      const offStr = String(offsets[i]).padStart(10, '0');
      out += `${offStr} 00000 n \r\n`;
    }

    out += `trailer\n<< /Size ${totalObjs + 1} /Root ${catalogObjId} 0 R >>\nstartxref\n${startXref}\n%%EOF\n`;

    return Buffer.from(out, 'latin1');
  }
}

class SlideBuilder {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.buf = '';
  }

  // PDF string escape helper
  esc(str) {
    if (!str) return '';
    return String(str)
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  // Draw rectangle
  rect(x, y, w, h, fillRgb = null, strokeRgb = null, lineWidth = 1) {
    let s = 'q\n';
    if (fillRgb) {
      s += `${fillRgb[0].toFixed(3)} ${fillRgb[1].toFixed(3)} ${fillRgb[2].toFixed(3)} rg\n`;
    }
    if (strokeRgb) {
      s += `${strokeRgb[0].toFixed(3)} ${strokeRgb[1].toFixed(3)} ${strokeRgb[2].toFixed(3)} RG\n`;
      s += `${lineWidth} w\n`;
    }
    s += `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re\n`;
    if (fillRgb && strokeRgb) s += 'B\n';
    else if (fillRgb) s += 'f\n';
    else if (strokeRgb) s += 'S\n';
    s += 'Q\n';
    this.buf += s;
  }

  // Text
  text(str, x, y, options = {}) {
    const font = options.font || 'F1'; // F1: regular, F2: bold, F3: italic
    const size = options.size || 12;
    const color = options.color || [0.1, 0.1, 0.1];

    let s = 'q\n';
    s += `${color[0].toFixed(3)} ${color[1].toFixed(3)} ${color[2].toFixed(3)} rg\n`;
    s += `BT\n/${font} ${size} Tf\n`;
    s += `1 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Tm\n`;
    s += `(${this.esc(str)}) Tj\n`;
    s += 'ET\nQ\n';
    this.buf += s;
  }

  // Text wrapping for multi-line paragraphs
  wrappedText(str, x, y, maxWidth, lineHeight, options = {}) {
    const font = options.font || 'F1';
    const size = options.size || 11;
    const color = options.color || [0.2, 0.2, 0.2];
    const maxLines = options.maxLines || 10;

    const words = String(str).split(' ');
    let lines = [];
    let currentLine = '';
    const approxCharWidth = (font === 'F2' ? 0.58 : 0.52) * size;

    for (let w of words) {
      let testLine = currentLine ? currentLine + ' ' + w : w;
      if (testLine.length * approxCharWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = w;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);

    let curY = y;
    for (let i = 0; i < Math.min(lines.length, maxLines); i++) {
      this.text(lines[i], x, curY, { font, size, color });
      curY -= lineHeight;
    }
    return curY;
  }

  // Professional Card
  card(x, y, w, h, options = {}) {
    const fill = options.fill || [1, 1, 1];
    const stroke = options.stroke || [0.88, 0.91, 0.94];
    const shadow = options.shadow !== false;

    if (shadow) {
      // Soft shadow simulation
      this.rect(x + 2, y - 2, w, h, [0.92, 0.94, 0.96], null);
    }
    this.rect(x, y, w, h, fill, stroke, options.lineWidth || 1);

    if (options.accentTop) {
      this.rect(x, y + h - 4, w, 4, options.accentTop, null);
    }
    if (options.accentLeft) {
      this.rect(x, y, 4, h, options.accentLeft, null);
    }
  }

  // Badge pill
  badge(str, x, y, options = {}) {
    const font = options.font || 'F2';
    const size = options.size || 9;
    const bg = options.bg || [0.93, 0.95, 0.98];
    const color = options.color || [0.15, 0.35, 0.8];
    const w = (str.length * size * 0.6) + 12;
    const h = size + 6;

    this.rect(x, y - 2, w, h, bg, null);
    this.text(str, x + 6, y + 1, { font, size, color });
    return w;
  }

  // Header template
  header(title, category = 'LAPORAN RISET PASAR & SAAS', slideNum = 1, totalSlides = 14) {
    // Top colored brand strip
    this.rect(0, 534, 960, 6, [0.145, 0.388, 0.922], null);

    // Category / Breadcrumb
    this.text(category.toUpperCase(), 45, 498, {
      font: 'F2',
      size: 9,
      color: [0.145, 0.388, 0.922]
    });

    // Main Title
    this.text(title, 45, 474, {
      font: 'F2',
      size: 20,
      color: [0.06, 0.09, 0.16]
    });

    // Divider Line
    this.rect(45, 460, 870, 1, [0.88, 0.91, 0.94], null);
  }

  // Footer template
  footer(slideNum, totalSlides = 14, customText = 'Akademia AI | Dokumen Riset Pasar & Peluang Bisnis SaaS Mahasiswa') {
    this.rect(45, 32, 870, 1, [0.88, 0.91, 0.94], null);
    this.text(customText, 45, 18, {
      font: 'F1',
      size: 8,
      color: [0.45, 0.5, 0.58]
    });
    this.text(`Slide ${slideNum} dari ${totalSlides}`, 860, 18, {
      font: 'F2',
      size: 8,
      color: [0.45, 0.5, 0.58]
    });
  }

  getContentStream() {
    return this.buf;
  }
}

module.exports = { SlideDeckPdf };
