# Junta o ecrã de boas-vindas (área acima do teclado) com um teclado desenhado por baixo: 01_onboarding_teclado.png
import sys, cairocffi as cairo
from PIL import Image
OUT = sys.argv[1]
top = Image.open(f'{OUT}/_onboarding_acima.png').convert('RGB')  # 780 x 1016 (@2x)
W, H, KH = 780, 1688, 1688 - top.height
s = cairo.ImageSurface(cairo.FORMAT_RGB24, W, KH); c = cairo.Context(s)
c.set_source_rgb(0.82, 0.83, 0.86); c.paint()
def key(x, y, w, h):
    c.new_sub_path(); r = 10
    c.arc(x + w - r, y + r, r, -1.5708, 0); c.arc(x + w - r, y + h - r, r, 0, 1.5708); c.arc(x + r, y + h - r, r, 1.5708, 3.1416); c.arc(x + r, y + r, r, 3.1416, 4.7124); c.close_path()
    c.set_source_rgb(1, 1, 1); c.fill()
rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"]
kw, kh, gap = 66, 92, 12
c.select_font_face('DejaVu Sans'); c.set_font_size(38)
for i, row in enumerate(rows):
    n = len(row); x0 = (W - (n * kw + (n - 1) * gap)) / 2; y = 40 + i * (kh + 24)
    for j, ch in enumerate(row):
        x = x0 + j * (kw + gap); key(x, y, kw, kh)
        c.set_source_rgb(0.1, 0.1, 0.1); xb, yb, ew, eh = c.text_extents(ch)[:4]; c.move_to(x + kw / 2 - ew / 2 - xb, y + kh / 2 + eh / 2); c.show_text(ch)
key(20, 40 + 3 * (kh + 24), 170, kh); key(210, 40 + 3 * (kh + 24), 360, kh); key(590, 40 + 3 * (kh + 24), 170, kh)
c.set_source_rgb(0.1, 0.1, 0.1); c.set_font_size(32)
for x, w, t in ((20, 170, '123'), (590, 170, 'OK')):
    xb, yb, ew, eh = c.text_extents(t)[:4]; c.move_to(x + w / 2 - ew / 2 - xb, 40 + 3 * (kh + 24) + kh / 2 + eh / 2); c.show_text(t)
s.write_to_png('/tmp/_kb.png')
out = Image.new('RGB', (W, H), 'white'); out.paste(top, (0, 0)); out.paste(Image.open('/tmp/_kb.png').convert('RGB'), (0, top.height))
out.save(f'{OUT}/01_onboarding_teclado.png')
