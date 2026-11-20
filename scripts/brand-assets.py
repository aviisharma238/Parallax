import os
import base64
from PIL import Image, ImageDraw
import numpy as np

src_path = r"C:\Users\ayush sharma\.gemini\antigravity\brain\86289c65-69fe-48f6-a10f-ac7a1db68555\.user_uploaded\media_1795190593183_afc06f6f.png"
src = Image.open(src_path).convert("RGBA")

# Content bbox
arr = np.array(src)
is_dark = (arr[:, :, 0] < 200) | (arr[:, :, 1] < 200) | (arr[:, :, 2] < 200)
coords = np.argwhere(is_dark)
y0, x0 = coords.min(axis=0)
y1, x1 = coords.max(axis=0)
cx = (x0 + x1) / 2
cy = (y0 + y1) / 2

# Canvas size centered
canvas_size = 720
crop_x0 = int(round(cx - canvas_size / 2))
crop_y0 = int(round(cy - canvas_size / 2))

square = Image.new("RGBA", (canvas_size, canvas_size), (255, 255, 255, 255))
square.paste(src, (-crop_x0, -crop_y0))

# Also create transparent version where white becomes transparent
arr_sq = np.array(square)
# Invert brightness for alpha of dark pixels
brightness = 0.299 * arr_sq[:, :, 0] + 0.587 * arr_sq[:, :, 1] + 0.114 * arr_sq[:, :, 2]
alpha = 255 - brightness
# Threshold slightly
alpha = np.clip(alpha * 1.05, 0, 255).astype(np.uint8)
transparent_sq = np.zeros_like(arr_sq)
transparent_sq[:, :, 3] = alpha
img_trans = Image.fromarray(transparent_sq, mode="RGBA")

def make_rounded_icon(img_sq, size, radius_pct=0.22):
    scale = 4
    high_size = size * scale
    resized = img_sq.resize((high_size, high_size), Image.Resampling.LANCZOS)
    r = int(high_size * radius_pct)
    
    # Rounded mask
    mask = Image.new("L", (high_size, high_size), 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle([0, 0, high_size - 1, high_size - 1], radius=r, fill=255)
    
    # Border
    border_draw = ImageDraw.Draw(resized)
    border_draw.rounded_rectangle([0, 0, high_size - 1, high_size - 1], radius=r, outline=(0, 0, 0, 20), width=max(1, scale))
    
    out = Image.new("RGBA", (high_size, high_size), (0, 0, 0, 0))
    out.paste(resized, (0, 0), mask)
    final = out.resize((size, size), Image.Resampling.LANCZOS)
    return final

site_pub = r"c:\Users\ayush sharma\projects\hairline\apps\site\public"
site_app = r"c:\Users\ayush sharma\projects\hairline\apps\site\app"

icon512 = make_rounded_icon(square, 512)
icon192 = make_rounded_icon(square, 192)
icon180 = make_rounded_icon(square, 180)
icon48 = make_rounded_icon(square, 48)
icon32 = make_rounded_icon(square, 32)
icon16 = make_rounded_icon(square, 16)

icon512.save(os.path.join(site_pub, "icon.png"), "PNG")
icon512.save(os.path.join(site_pub, "logo.png"), "PNG")
icon180.save(os.path.join(site_pub, "apple-touch-icon.png"), "PNG")
icon512.save(os.path.join(site_app, "icon.png"), "PNG")
icon180.save(os.path.join(site_app, "apple-icon.png"), "PNG")

# Transparent logo mark
img_trans.resize((512, 512), Image.Resampling.LANCZOS).save(os.path.join(site_pub, "logo-mark.png"), "PNG")

# Favicon.ico with multiple sizes
icon32.save(os.path.join(site_pub, "favicon.ico"), format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])
icon32.save(os.path.join(site_app, "favicon.ico"), format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])

# Create icon.svg embedding the base64 png
with open(os.path.join(site_pub, "icon.png"), "rb") as f:
    b64 = base64.b64encode(f.read()).decode("utf-8")

svg_content = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
  <image href="data:image/png;base64,{b64}" width="512" height="512" />
</svg>"""

with open(os.path.join(site_pub, "icon.svg"), "w", encoding="utf-8") as f:
    f.write(svg_content)

print("Brand assets generated successfully with transparent mark!")
