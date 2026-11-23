import sys
import os
import zlib

# Exact character widths for Standard 14 Helvetica font (per 1000 units of font size)
HELVETICA_WIDTHS = {
    ' ': 278, '!': 278, '"': 355, '#': 556, '$': 556, '%': 889, '&': 667, "'": 191,
    '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
    '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556,
    '8': 556, '9': 556, ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556,
    '@': 1015, 'A': 667, 'B': 667, 'C': 722, 'D': 722, 'E': 667, 'F': 611, 'G': 778,
    'H': 722, 'I': 278, 'J': 500, 'K': 667, 'L': 556, 'M': 833, 'N': 722, 'O': 778,
    'P': 667, 'Q': 778, 'R': 722, 'S': 667, 'T': 611, 'U': 722, 'V': 667, 'W': 944,
    'X': 667, 'Y': 667, 'Z': 611, '[': 278, '\\': 278, ']': 278, '^': 469, '_': 556,
    '`': 333, 'a': 556, 'b': 556, 'c': 500, 'd': 556, 'e': 556, 'f': 278, 'g': 556,
    'h': 556, 'i': 222, 'j': 222, 'k': 500, 'l': 222, 'm': 833, 'n': 556, 'o': 556,
    'p': 556, 'q': 556, 'r': 333, 's': 500, 't': 278, 'u': 556, 'v': 500, 'w': 722,
    'x': 500, 'y': 500, 'z': 500, '{': 334, '|': 260, '}': 334, '~': 584
}

HELVETICA_BOLD_WIDTHS = {
    ' ': 278, '!': 333, '"': 474, '#': 556, '$': 556, '%': 889, '&': 722, "'": 238,
    '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
    '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556,
    '8': 556, '9': 556, ':': 333, ';': 333, '<': 584, '=': 584, '>': 584, '?': 611,
    '@': 975, 'A': 722, 'B': 722, 'C': 722, 'D': 722, 'E': 667, 'F': 611, 'G': 778,
    'H': 722, 'I': 278, 'J': 556, 'K': 722, 'L': 611, 'M': 833, 'N': 722, 'O': 778,
    'P': 667, 'Q': 778, 'R': 722, 'S': 667, 'T': 611, 'U': 722, 'V': 667, 'W': 944,
    'X': 667, 'Y': 667, 'Z': 611, '[': 333, '\\': 278, ']': 333, '^': 584, '_': 556,
    '`': 333, 'a': 556, 'b': 611, 'c': 556, 'd': 611, 'e': 556, 'f': 333, 'g': 611,
    'h': 611, 'i': 278, 'j': 278, 'k': 556, 'l': 278, 'm': 889, 'n': 611, 'o': 611,
    'p': 611, 'q': 611, 'r': 389, 's': 556, 't': 333, 'u': 611, 'v': 556, 'w': 778,
    'x': 556, 'y': 556, 'z': 500, '{': 389, '|': 280, '}': 389, '~': 584
}

def get_string_width(text, font_size, is_bold=False):
    table = HELVETICA_BOLD_WIDTHS if is_bold else HELVETICA_WIDTHS
    w = 0
    for ch in text:
        w += table.get(ch, 550)
    return (w / 1000.0) * font_size

def wrap_text(text, max_width, font_size, is_bold=False):
    words = text.split()
    if not words:
        return []
    lines = []
    curr = []
    curr_w = 0
    space_w = get_string_width(' ', font_size, is_bold)
    for w in words:
        w_len = get_string_width(w, font_size, is_bold)
        if curr and (curr_w + space_w + w_len > max_width):
            lines.append(" ".join(curr))
            curr = [w]
            curr_w = w_len
        else:
            if curr:
                curr_w += space_w + w_len
            else:
                curr_w = w_len
            curr.append(w)
    if curr:
        lines.append(" ".join(curr))
    return lines

class PDFReportGenerator:
    def __init__(self, filename):
        self.filename = filename
        self.w = 595.28  # A4 width (pt)
        self.h = 841.89  # A4 height (pt)
        self.margin_left = 48.0
        self.margin_right = 48.0
        self.margin_top = 52.0
        self.margin_bottom = 54.0
        self.content_w = self.w - self.margin_left - self.margin_right
        
        self.pages_cmds = []   # list of byte command lists per page
        self.current_page = []
        self.y = self.h - self.margin_top
        self.page_number = 0
        self.total_pages = 0
        self.current_section = "Laporan Riset Mahasiswa"
        
        # Colors
        self.C_PRIMARY = (0.09, 0.15, 0.28)       # #172647 Navy Dark
        self.C_SECONDARY = (0.15, 0.39, 0.92)     # #2563EB Royal Blue
        self.C_ACCENT_TEAL = (0.05, 0.58, 0.53)   # #0D9488 Teal
        self.C_ACCENT_ORANGE = (0.85, 0.45, 0.08) # #D97314 Amber
        self.C_TEXT_DARK = (0.08, 0.11, 0.18)     # #141C2E Dark Slate
        self.C_TEXT_BODY = (0.20, 0.25, 0.33)     # #334054 Slate
        self.C_TEXT_MUTED = (0.42, 0.48, 0.58)    # #6B7A94 Muted Slate
        self.C_BG_LIGHT = (0.96, 0.97, 0.99)      # #F5F7FB Light Ice Blue
        self.C_BG_CARD = (0.97, 0.98, 0.99)       # #F8FAFC Card BG
        self.C_BORDER = (0.88, 0.90, 0.94)        # #E1E6F0 Border
        self.C_WHITE = (1.0, 1.0, 1.0)
        self.C_SUCCESS = (0.09, 0.64, 0.29)
        self.C_DANGER = (0.86, 0.15, 0.15)

    def escape_text(self, text):
        return text.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')

    def start_new_page(self, is_cover=False):
        if self.current_page:
            self.pages_cmds.append(self.current_page)
            self.current_page = []
        self.page_number += 1
        self.y = self.h - self.margin_top
        
        if not is_cover:
            # Draw running header
            self.draw_rect(self.margin_left, self.h - 38, self.content_w, 0.6, fill=True, fill_color=self.C_BORDER)
            self.draw_text(self.margin_left, self.h - 32, "RESEARCH & SAAS PROPOSAL", font="F2", size=7.5, color=self.C_SECONDARY)
            self.draw_text(self.w - self.margin_right, self.h - 32, self.current_section.upper(), font="F1", size=7.5, color=self.C_TEXT_MUTED, align="right")
            self.y = self.h - self.margin_top - 12

    def check_space(self, needed_height):
        if self.y - needed_height < self.margin_bottom:
            self.start_new_page()

    def draw_rect(self, x, y, w, h, fill=True, stroke=False, fill_color=(0,0,0), stroke_color=(0,0,0), line_width=1.0):
        cmds = []
        cmds.append(b"q\n")
        if fill:
            cmds.append(f"{fill_color[0]:.3f} {fill_color[1]:.3f} {fill_color[2]:.3f} rg\n".encode())
        if stroke:
            cmds.append(f"{stroke_color[0]:.3f} {stroke_color[1]:.3f} {stroke_color[2]:.3f} RG\n{line_width:.2f} w\n".encode())
        cmds.append(f"{x:.2f} {y:.2f} {w:.2f} {h:.2f} re\n".encode())
        if fill and stroke:
            cmds.append(b"B\n")
        elif fill:
            cmds.append(b"f\n")
        else:
            cmds.append(b"S\n")
        cmds.append(b"Q\n")
        self.current_page.append(b"".join(cmds))

    def draw_text(self, x, y, text, font="F1", size=10.0, color=(0,0,0), align="left"):
        is_bold = (font == "F2")
        txt_width = get_string_width(text, size, is_bold)
        actual_x = x
        if align == "right":
            actual_x = x - txt_width
        elif align == "center":
            actual_x = x - (txt_width / 2.0)
            
        safe_str = self.escape_text(text)
        cmd = f"q\nBT\n/{font} {size:.2f} Tf\n{color[0]:.3f} {color[1]:.3f} {color[2]:.3f} rg\n{actual_x:.2f} {y:.2f} Td\n({safe_str}) Tj\nET\nQ\n".encode('latin1', 'replace')
        self.current_page.append(cmd)

    def add_h1(self, text, section_name=None):
        if section_name:
            self.current_section = section_name
        self.check_space(55)
        self.y -= 12
        # Accent left pill bar
        self.draw_rect(self.margin_left, self.y - 4, 4, 22, fill=True, fill_color=self.C_SECONDARY)
        self.draw_text(self.margin_left + 12, self.y, text, font="F2", size=17.0, color=self.C_PRIMARY)
        self.y -= 26

    def add_h2(self, text):
        self.check_space(38)
        self.y -= 8
        self.draw_text(self.margin_left, self.y, text, font="F2", size=13.0, color=self.C_PRIMARY)
        # Small accent underline
        w = min(self.content_w, get_string_width(text, 13.0, is_bold=True) + 10)
        self.draw_rect(self.margin_left, self.y - 3, w, 1.2, fill=True, fill_color=self.C_ACCENT_TEAL)
        self.y -= 16

    def add_h3(self, text, color=None):
        self.check_space(26)
        self.y -= 4
        c = color if color else self.C_SECONDARY
        self.draw_text(self.margin_left, self.y, text, font="F2", size=10.5, color=c)
        self.y -= 14

    def add_paragraph(self, text, size=9.5, color=None, leading=13.5, space_below=6):
        c = color if color else self.C_TEXT_BODY
        lines = wrap_text(text, self.content_w, size, is_bold=False)
        total_h = len(lines) * leading + space_below
        self.check_space(total_h)
        for line in lines:
            self.draw_text(self.margin_left, self.y, line, font="F1", size=size, color=c)
            self.y -= leading
        self.y -= space_below

    def add_bullet(self, title, desc, size=9.0, leading=12.5, space_below=4):
        full_text = f"{title}: {desc}" if title else desc
        # Wrap with indent
        bullet_indent = 16.0
        avail_w = self.content_w - bullet_indent
        lines = wrap_text(full_text, avail_w, size, is_bold=False)
        total_h = len(lines) * leading + space_below
        self.check_space(total_h)
        
        # Draw bullet symbol
        self.draw_rect(self.margin_left + 3, self.y + 2.5, 4, 4, fill=True, fill_color=self.C_SECONDARY)
        
        # Print lines with bold title if applicable
        for i, line in enumerate(lines):
            self.draw_text(self.margin_left + bullet_indent, self.y, line, font="F1", size=size, color=self.C_TEXT_BODY)
            self.y -= leading
        self.y -= space_below

    def add_callout(self, title, text, kind="info"):
        palette = {
            "info": (self.C_SECONDARY, (0.95, 0.97, 1.0), self.C_SECONDARY),
            "warning": (self.C_ACCENT_ORANGE, (1.0, 0.98, 0.94), self.C_ACCENT_ORANGE),
            "success": (self.C_SUCCESS, (0.94, 0.99, 0.95), self.C_SUCCESS),
            "teal": (self.C_ACCENT_TEAL, (0.93, 0.98, 0.98), self.C_ACCENT_TEAL)
        }
        bar_col, bg_col, title_col = palette.get(kind, palette["info"])
        
        lines = wrap_text(text, self.content_w - 24, 9.0, is_bold=False)
        card_h = 24 + len(lines) * 12.5 + 8
        self.check_space(card_h + 10)
        
        self.y -= 4
        box_y = self.y - card_h + 10
        # Background box
        self.draw_rect(self.margin_left, box_y, self.content_w, card_h, fill=True, stroke=True, fill_color=bg_col, stroke_color=self.C_BORDER, line_width=0.8)
        # Left accent stripe
        self.draw_rect(self.margin_left, box_y, 4, card_h, fill=True, fill_color=bar_col)
        
        # Title
        self.draw_text(self.margin_left + 14, self.y - 2, title, font="F2", size=9.5, color=title_col)
        curr_y = self.y - 16
        for line in lines:
            self.draw_text(self.margin_left + 14, curr_y, line, font="F1", size=9.0, color=self.C_TEXT_BODY)
            curr_y -= 12.5
            
        self.y = box_y - 8

    def add_kpi_grid(self, kpis):
        # kpis: list of (number_str, label_str, subtext_str)
        n = len(kpis)
        gap = 10.0
        box_w = (self.content_w - (n - 1) * gap) / n
        box_h = 62.0
        self.check_space(box_h + 12)
        
        self.y -= 4
        box_y = self.y - box_h
        for i, (num, label, sub) in enumerate(kpis):
            bx = self.margin_left + i * (box_w + gap)
            self.draw_rect(bx, box_y, box_w, box_h, fill=True, stroke=True, fill_color=self.C_BG_CARD, stroke_color=self.C_BORDER, line_width=0.8)
            # Top accent bar on each card
            self.draw_rect(bx, box_y + box_h - 3, box_w, 3, fill=True, fill_color=self.C_SECONDARY if i % 2 == 0 else self.C_ACCENT_TEAL)
            
            # Number
            self.draw_text(bx + 10, box_y + 38, num, font="F2", size=15.0, color=self.C_PRIMARY)
            # Label
            self.draw_text(bx + 10, box_y + 24, label, font="F2", size=8.5, color=self.C_TEXT_DARK)
            # Subtext
            self.draw_text(bx + 10, box_y + 11, sub, font="F1", size=7.5, color=self.C_TEXT_MUTED)
            
        self.y = box_y - 12

    def add_table(self, headers, rows, col_widths, alignments=None):
        # headers: list of strings
        # rows: list of list of strings
        # col_widths: list of float widths (sum should roughly equal self.content_w)
        if alignments is None:
            alignments = ["left"] * len(headers)
            
        # Pre-wrap all cells
        wrapped_rows = []
        for row in rows:
            max_lines = 1
            row_cells = []
            for col_idx, cell_text in enumerate(row):
                w = col_widths[col_idx] - 10 # 5pt padding on each side
                lines = wrap_text(cell_text, w, 8.5, is_bold=False)
                if not lines:
                    lines = [""]
                if len(lines) > max_lines:
                    max_lines = len(lines)
                row_cells.append(lines)
            row_h = max_lines * 11.5 + 10
            wrapped_rows.append((row_cells, row_h))
            
        header_h = 22.0
        total_table_h = header_h + sum(r[1] for r in wrapped_rows)
        
        # Check if at least header + first row fits, else break page
        first_row_h = wrapped_rows[0][1] if wrapped_rows else 20
        self.check_space(header_h + first_row_h + 10)
        
        self.y -= 4
        # Draw Header
        hy = self.y - header_h
        self.draw_rect(self.margin_left, hy, self.content_w, header_h, fill=True, fill_color=self.C_PRIMARY)
        curr_x = self.margin_left
        for col_idx, h_text in enumerate(headers):
            cw = col_widths[col_idx]
            tx = curr_x + 6 if alignments[col_idx] == "left" else (curr_x + cw - 6 if alignments[col_idx] == "right" else curr_x + cw/2)
            self.draw_text(tx, hy + 7, h_text, font="F2", size=8.5, color=self.C_WHITE, align=alignments[col_idx])
            curr_x += cw
            
        self.y = hy
        
        # Draw Rows
        for r_idx, (cells, r_h) in enumerate(wrapped_rows):
            if self.y - r_h < self.margin_bottom:
                # Page break inside table
                self.start_new_page()
                # Re-draw header on new page
                hy = self.y - header_h
                self.draw_rect(self.margin_left, hy, self.content_w, header_h, fill=True, fill_color=self.C_PRIMARY)
                cx = self.margin_left
                for col_idx, h_text in enumerate(headers):
                    cw = col_widths[col_idx]
                    tx = cx + 6 if alignments[col_idx] == "left" else (cx + cw - 6 if alignments[col_idx] == "right" else cx + cw/2)
                    self.draw_text(tx, hy + 7, h_text, font="F2", size=8.5, color=self.C_WHITE, align=alignments[col_idx])
                    cx += cw
                self.y = hy

            ry = self.y - r_h
            bg_col = self.C_WHITE if (r_idx % 2 == 0) else self.C_BG_LIGHT
            self.draw_rect(self.margin_left, ry, self.content_w, r_h, fill=True, stroke=True, fill_color=bg_col, stroke_color=self.C_BORDER, line_width=0.5)
            
            cx = self.margin_left
            for col_idx, cell_lines in enumerate(cells):
                cw = col_widths[col_idx]
                cell_y = self.y - 12
                for cl in cell_lines:
                    tx = cx + 6 if alignments[col_idx] == "left" else (cx + cw - 6 if alignments[col_idx] == "right" else cx + cw/2)
                    self.draw_text(tx, cell_y, cl, font="F1", size=8.5, color=self.C_TEXT_DARK, align=alignments[col_idx])
                    cell_y -= 11.0
                cx += cw
            self.y = ry
            
        self.y -= 10

    def add_cover_page(self):
        self.start_new_page(is_cover=True)
        # Deep Navy Header Banner
        banner_h = 320.0
        banner_y = self.h - banner_h
        self.draw_rect(0, banner_y, self.w, banner_h, fill=True, fill_color=self.C_PRIMARY)
        
        # Subtle accent geometric bands
        self.draw_rect(0, banner_y, self.w, 6, fill=True, fill_color=self.C_SECONDARY)
        self.draw_rect(0, banner_y + 6, self.w, 2, fill=True, fill_color=self.C_ACCENT_TEAL)
        
        # Pill Tag on Cover
        self.draw_rect(self.margin_left, self.h - 90, 160, 20, fill=True, fill_color=self.C_SECONDARY)
        self.draw_text(self.margin_left + 80, self.h - 77, "MARKET RESEARCH & SAAS BLUEPRINT", font="F2", size=8.0, color=self.C_WHITE, align="center")
        
        # Main Title
        self.draw_text(self.margin_left, self.h - 135, "LAPORAN RISET KOMPREHENSIF", font="F2", size=24.0, color=self.C_WHITE)
        self.draw_text(self.margin_left, self.h - 168, "10 Masalah Krusial Mahasiswa & Desain", font="F2", size=18.0, color=(0.88, 0.92, 1.0))
        self.draw_text(self.margin_left, self.h - 195, "Solusi SaaS Komersial Siap Jual", font="F2", size=18.0, color=(0.45, 0.72, 1.0))
        
        # Subtitle description in banner
        sub_desc = "Sintesis data empiris dari 10 artikel & jurnal ilmiah nasional mengenai dinamika akademik, psikososial, dan finansial mahasiswa di Indonesia beserta rancangan produk Micro-SaaS/B2B bernilai jual tinggi."
        lines = wrap_text(sub_desc, self.content_w - 40, 9.5, is_bold=False)
        sy = self.h - 228
        for l in lines:
            self.draw_text(self.margin_left, sy, l, font="F1", size=9.5, color=(0.75, 0.82, 0.92))
            sy -= 14
            
        # Middle Body Section of Cover
        self.y = banner_y - 28
        
        # Highlight Box on Cover (Executive Snapshot)
        box_w = self.content_w
        box_h = 130.0
        box_y = self.y - box_h
        self.draw_rect(self.margin_left, box_y, box_w, box_h, fill=True, stroke=True, fill_color=self.C_BG_CARD, stroke_color=self.C_BORDER, line_width=1.0)
        self.draw_rect(self.margin_left, box_y, 5, box_h, fill=True, fill_color=self.C_ACCENT_TEAL)
        
        self.draw_text(self.margin_left + 16, self.y - 16, "RINGKASAN STRATEGIS RISET (EXECUTIVE TEASER)", font="F2", size=10.5, color=self.C_PRIMARY)
        teaser_text = (
            "Riset ini memetakan 10 masalah esensial yang dihadapi lebih dari 9,3 juta mahasiswa Indonesia: krisis bimbingan skripsi, "
            "hambatan sitasi ilmiah, wabah free rider dalam kerja kelompok, teror pinjaman online & mismanagement keuangan kos, "
            "jurang skill 1,03 juta sarjana menganggur, gangguan kesehatan fisik (gastritis), hingga isolasi sosial mahasiswa rantau. "
            "Dari 10 masalah ini, dirancang 5 solusi SaaS tervalidasi yang siap dimonetisasi via skema B2C subscription mikro "
            "(Rp19k - Rp49k/bln) dan lisensi enterprise B2B ke perguruan tinggi (Rp5jt - Rp25jt/thn)."
        )
        t_lines = wrap_text(teaser_text, box_w - 32, 9.0, is_bold=False)
        cy = self.y - 32
        for tl in t_lines:
            self.draw_text(self.margin_left + 16, cy, tl, font="F1", size=8.8, color=self.C_TEXT_BODY)
            cy -= 12.5
            
        self.y = box_y - 20
        
        # 3 Key Stat Badges on Cover
        self.add_kpi_grid([
            ("10 Riset", "Artikel & Jurnal", "Konteks Indonesia"),
            ("5 Produk", "Arsitektur SaaS", "B2C & B2B Campus"),
            ("Rp 19k - 149k", "Rentang Monetisasi", "Willingness to Pay")
        ])
        
        # Metadata Card at Bottom of Cover
        meta_y = 65.0
        meta_h = 60.0
        self.draw_rect(self.margin_left, meta_y, self.content_w, meta_h, fill=True, stroke=True, fill_color=self.C_BG_LIGHT, stroke_color=self.C_BORDER, line_width=0.8)
        self.draw_text(self.margin_left + 14, meta_y + 42, "Kategori: Market Intelligence, Product Design & Commercial SaaS Strategy", font="F2", size=8.5, color=self.C_PRIMARY)
        self.draw_text(self.margin_left + 14, meta_y + 26, "Disusun untuk: Founder / Software Entrepreneur | Format: Whitepaper & Actionable Roadmap", font="F1", size=8.0, color=self.C_TEXT_BODY)
        self.draw_text(self.margin_left + 14, meta_y + 12, "Tahun Rilis: 2026 | Lisensi Dokumen: Exclusive Commercial Research Report", font="F1", size=8.0, color=self.C_TEXT_MUTED)

    def finalize_pdf(self):
        # Pass 2: Append footers with actual page numbers to every page (except cover)
        self.total_pages = len(self.pages_cmds)
        
        for p_idx, page in enumerate(self.pages_cmds):
            page_num = p_idx + 1
            if page_num > 1: # Skip cover
                cmds = []
                # Thin divider line above footer
                cmds.append(b"q\n")
                cmds.append(f"{self.C_BORDER[0]:.3f} {self.C_BORDER[1]:.3f} {self.C_BORDER[2]:.3f} rg\n".encode())
                cmds.append(f"{self.margin_left:.2f} {self.margin_bottom - 12:.2f} {self.content_w:.2f} 0.6 re\nf\nQ\n".encode())
                
                # Left footer text
                foot_left = "Laporan Riset Masalah Mahasiswa & Solusi SaaS Komersial - Confidential & Proprietary"
                cmds.append(b"q\nBT\n/F1 7.5 Tf\n")
                cmds.append(f"{self.C_TEXT_MUTED[0]:.3f} {self.C_TEXT_MUTED[1]:.3f} {self.C_TEXT_MUTED[2]:.3f} rg\n".encode())
                cmds.append(f"{self.margin_left:.2f} {self.margin_bottom - 24:.2f} Td\n({self.escape_text(foot_left)}) Tj\nET\nQ\n".encode('latin1'))
                
                # Right footer text: Halaman X dari Y
                foot_right = f"Halaman {page_num} dari {self.total_pages}"
                txt_w = get_string_width(foot_right, 7.5, is_bold=True)
                rx = self.w - self.margin_right - txt_w
                cmds.append(b"q\nBT\n/F2 7.5 Tf\n")
                cmds.append(f"{self.C_SECONDARY[0]:.3f} {self.C_SECONDARY[1]:.3f} {self.C_SECONDARY[2]:.3f} rg\n".encode())
                cmds.append(f"{rx:.2f} {self.margin_bottom - 24:.2f} Td\n({self.escape_text(foot_right)}) Tj\nET\nQ\n".encode('latin1'))
                
                page.append(b"".join(cmds))

        # Build PDF objects
        total_p = self.total_pages
        page_obj_ids = [3 + i for i in range(total_p)]
        content_obj_ids = [3 + total_p + i for i in range(total_p)]
        font1_id = 3 + 2 * total_p
        font2_id = font1_id + 1
        font3_id = font1_id + 2
        
        cat = f"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n".encode()
        kids_str = " ".join([f"{pid} 0 R" for pid in page_obj_ids])
        pages_obj = f"2 0 obj\n<< /Type /Pages /Kids [{kids_str}] /Count {total_p} >>\nendobj\n".encode()
        
        page_objs = []
        for i in range(total_p):
            pid = page_obj_ids[i]
            cid = content_obj_ids[i]
            p_bytes = f"{pid} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {self.w:.2f} {self.h:.2f}] /Contents {cid} 0 R /Resources << /Font << /F1 {font1_id} 0 R /F2 {font2_id} 0 R /F3 {font3_id} 0 R >> >> >>\nendobj\n".encode()
            page_objs.append(p_bytes)
            
        content_objs = []
        for i in range(total_p):
            cid = content_obj_ids[i]
            raw_data = b"".join(self.pages_cmds[i])
            comp_data = zlib.compress(raw_data)
            c_bytes = f"{cid} 0 obj\n<< /Length {len(comp_data)} /Filter /FlateDecode >>\nstream\n".encode() + comp_data + b"\nendstream\nendobj\n"
            content_objs.append(c_bytes)
            
        f1 = f"{font1_id} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n".encode()
        f2 = f"{font2_id} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n".encode()
        f3 = f"{font3_id} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique >>\nendobj\n".encode()
        
        all_objs = [cat, pages_obj] + page_objs + content_objs + [f1, f2, f3]
        
        header = b"%PDF-1.4\n"
        offsets = [0]
        curr_offset = len(header)
        body = []
        for obj in all_objs:
            offsets.append(curr_offset)
            body.append(obj)
            curr_offset += len(obj)
            
        num_objects = len(all_objs) + 1
        xref_offset = curr_offset
        xref = [f"xref\n0 {num_objects}\n0000000000 65535 f \n".encode()]
        for off in offsets[1:]:
            xref.append(f"{off:010d} 00000 n \n".encode())
            
        trailer = f"trailer\n<< /Size {num_objects} /Root 1 0 R >>\nstartxref\n{xref_offset}\n%%EOF\n".encode()
        
        with open(self.filename, "wb") as f:
            f.write(header + b"".join(body) + b"".join(xref) + trailer)
            
        print(f"Laporan PDF berhasil dibuat: {self.filename} ({total_p} halaman)")

print("PDF Engine class ready.")
