# Gera os ícones da HAVEN (mascote em fundo violeta) para iOS, Android, splash e web.
import math, cairocffi as cairo
VIOLET=(0x5B/255,0x3B/255,0xE0/255); SKIN=(1,0xD9/255,0xB8/255); HAIR=(0x2B/255,0x1B/255,0x12/255)
INK=(0x24/255,0x17/255,0x0F/255); CHEEK=(1,0x8F/255,0xA0/255)
def face(c, cx, cy, d, mono=False):
    # d = diâmetro da cara; mesmas proporções do widget (caixa 0..1)
    x0, y0 = cx-d/2, cy-d/2
    P=lambda u,v:(x0+u*d, y0+v*d)
    col=lambda rgb:(1,1,1) if mono else rgb
    c.set_source_rgb(*col(SKIN)); c.arc(*P(0.5,0.52), 0.47*d, 0, 2*math.pi); c.fill()
    if mono: return
    # cabelo: tudo o que fica acima da franja, recortado pela cabeça
    c.save(); c.arc(*P(0.5,0.52), 0.47*d, 0, 2*math.pi); c.clip()
    c.set_source_rgb(*HAIR); c.move_to(*P(0,0.52)); c.line_to(*P(0,0)); c.line_to(*P(1,0)); c.line_to(*P(1,0.52))
    c.curve_to(*P(0.85,0.3),*P(0.15,0.3),*P(0,0.52)); c.close_path(); c.fill(); c.restore()
    c.set_source_rgb(*INK)
    for u in (0.35,0.65): c.arc(*P(u,0.55),0.055*d,0,2*math.pi); c.fill()
    c.set_source_rgb(*CHEEK)
    for u in (0.24,0.76): c.arc(*P(u,0.66),0.06*d,0,2*math.pi); c.fill()
    c.set_source_rgb(*INK); c.set_line_width(0.035*d); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(*P(0.4,0.69)); c.curve_to(*P(0.45,0.765),*P(0.55,0.765),*P(0.6,0.69)); c.stroke()
def make(path, size, bg=True, scale=0.62, mono=False, solid=None):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,size,size); c=cairo.Context(s)
    if solid: c.set_source_rgb(*solid); c.paint()
    elif bg:
        g=cairo.LinearGradient(0,0,0,size); g.add_color_stop_rgb(0,0x6F/255,0x52/255,0xF2/255); g.add_color_stop_rgb(1,*VIOLET); c.set_source(g); c.paint()
    if not solid: face(c,size/2,size*0.53,size*scale,mono)
    s.write_to_png(path)
A='/home/claude/haven-repo/assets/'
make(A+'icon.png',1024)                              # iOS: quadrado, sem transparência
make(A+'android-icon-foreground.png',1024,bg=False,scale=0.5)  # dentro da zona segura
make(A+'android-icon-background.png',1024,solid=VIOLET)
make(A+'android-icon-monochrome.png',1024,bg=False,scale=0.5,mono=True)
make(A+'splash-icon.png',1024,bg=False,scale=0.8)
make(A+'favicon.png',48)
make('/home/claude/haven-repo/store/play-icon-512.png',512)
