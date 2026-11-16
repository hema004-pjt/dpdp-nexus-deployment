import os
from PIL import Image, ImageDraw, ImageFont

def create_nexus_icon(size: int) -> Image.Image:
    # High-res canvas with supersampling for smooth rendering
    scale = 4
    canvas_size = size * scale
    img = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Background rounded container / shield
    margin = int(canvas_size * 0.06)
    radius = int(canvas_size * 0.22)
    # Deep slate graphite background
    draw.rounded_rectangle(
        [margin, margin, canvas_size - margin, canvas_size - margin],
        radius=radius,
        fill=(15, 23, 42, 255), # slate-900
        outline=(234, 88, 12, 200), # Saffron border
        width=max(2, int(canvas_size * 0.025))
    )

    # Saffron shield accent (DPDP emblem)
    cx, cy = canvas_size // 2, canvas_size // 2
    r_shield = int(canvas_size * 0.28)

    # Stylized "N" (Nexus) + Shield geometry
    pts = [
        (cx, cy - r_shield),
        (cx + int(r_shield * 0.85), cy - int(r_shield * 0.45)),
        (cx + int(r_shield * 0.7), cy + int(r_shield * 0.5)),
        (cx, cy + r_shield),
        (cx - int(r_shield * 0.7), cy + int(r_shield * 0.5)),
        (cx - int(r_shield * 0.85), cy - int(r_shield * 0.45)),
    ]
    # Emerald green accent for privacy security
    draw.polygon(pts, fill=(16, 185, 129, 220), outline=(245, 158, 11, 255))

    # Inner saffron core
    core_pts = [
        (cx, cy - int(r_shield * 0.55)),
        (cx + int(r_shield * 0.45), cy - int(r_shield * 0.2)),
        (cx + int(r_shield * 0.35), cy + int(r_shield * 0.3)),
        (cx, cy + int(r_shield * 0.6)),
        (cx - int(r_shield * 0.35), cy + int(r_shield * 0.3)),
        (cx - int(r_shield * 0.45), cy - int(r_shield * 0.2)),
    ]
    draw.polygon(core_pts, fill=(245, 158, 11, 255))

    # Downsample with high-quality Lanczos filter
    return img.resize((size, size), Image.Resampling.LANCZOS)

# Create extension icons
ext_icons_dir = r"DPDP-Nexus-Phase3/extension/icons"
os.makedirs(ext_icons_dir, exist_ok=True)
for s in [16, 32, 48, 128]:
    icon = create_nexus_icon(s)
    icon.save(os.path.join(ext_icons_dir, f"icon{s}.png"), "PNG")
print("Extension icons generated.")

# Create public PWA icons
pub_icons_dir = r"DPDP-Nexus-Phase3/public/icons"
os.makedirs(pub_icons_dir, exist_ok=True)
for s in [72, 96, 128, 144, 152, 192, 384, 512]:
    icon = create_nexus_icon(s)
    icon.save(os.path.join(pub_icons_dir, f"icon-{s}.png"), "PNG")

# App icons
create_nexus_icon(180).save(r"DPDP-Nexus-Phase3/public/apple-touch-icon.png", "PNG")
create_nexus_icon(32).save(r"DPDP-Nexus-Phase3/public/favicon.png", "PNG")
create_nexus_icon(512).save(r"DPDP-Nexus-Phase3/public/icons/icon-maskable-512.png", "PNG")
print("Public PWA icons generated.")
