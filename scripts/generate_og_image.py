from PIL import Image, ImageDraw, ImageFont
import os


def create_og_image():
    width = 1200
    height = 630

    # 1. Clean solid executive Warm Alabaster canvas (#FAF9F6) — zero gradients, zero grids
    img = Image.new("RGBA", (width, height), (250, 249, 246, 255))
    draw = ImageDraw.Draw(img)

    # 2. Top solid Architectural Forest Green band (#165B33)
    draw.rectangle([0, 0, width, 10], fill=(22, 91, 51, 255))

    # Subtle outer architectural frame inside canvas
    draw.rectangle([32, 32, width - 32, height - 32], outline=(17, 24, 39, 32), width=1)

    # 3. Load and position crisp company logo on Porcelain card (#FFFFFF)
    logo_path = os.path.join("assets", "images", "logo.png")
    if os.path.exists(logo_path):
        logo = Image.open(logo_path).convert("RGBA")
        logo_size = 112
        logo = logo.resize((logo_size, logo_size), Image.Resampling.LANCZOS)

        box_x, box_y = 80, 74
        draw.rectangle(
            [box_x - 14, box_y - 14, box_x + logo_size + 14, box_y + logo_size + 14],
            fill=(255, 255, 255, 255),
            outline=(17, 24, 39, 45),
            width=1,
        )
        img.paste(logo, (box_x, box_y), logo)

    # 4. Typography
    font_bold = "C:/Windows/Fonts/segoeuib.ttf"
    font_semi = "C:/Windows/Fonts/segoeui.ttf"
    if not os.path.exists(font_semi):
        font_semi = "C:/Windows/Fonts/arial.ttf"
        font_bold = "C:/Windows/Fonts/arialbd.ttf"

    title_font = ImageFont.truetype(font_bold, 44)
    sub_entity_font = ImageFont.truetype(font_bold, 19)
    meta_font = ImageFont.truetype(font_bold, 16)
    headline_font = ImageFont.truetype(font_bold, 44)
    desc_font = ImageFont.truetype(font_semi, 24)
    domain_font = ImageFont.truetype(font_bold, 21)

    # Brand Name next to logo
    brand_x = 236
    draw.text((brand_x, 76), "JM VERTEX", fill=(17, 24, 39, 255), font=title_font)
    jm_w = draw.textlength("JM VERTEX ", font=title_font)
    draw.text((brand_x + jm_w, 76), "TECHNOLOGIES", fill=(22, 91, 51, 255), font=title_font)
    draw.text((brand_x, 128), "PVT LTD", fill=(71, 85, 105, 255), font=sub_entity_font)

    # Editorial hairline rule & plain uppercase metadata (no pill box)
    draw.line([(brand_x, 166), (920, 166)], fill=(17, 24, 39, 45), width=1)
    draw.text(
        (brand_x, 178),
        "ENTERPRISE SOFTWARE  ·  CLOUD SAAS  ·  AI ENGINEERING",
        fill=(22, 91, 51, 255),
        font=meta_font,
    )

    # Main Headline
    draw.text((80, 258), "Software Platforms &", fill=(17, 24, 39, 255), font=headline_font)
    draw.text((80, 314), "Cloud Infrastructure Systems", fill=(22, 91, 51, 255), font=headline_font)

    # Description (concise corporate copy)
    draw.text(
        (80, 392),
        "Full-cycle web applications, cloud infrastructure, and intelligent automation",
        fill=(71, 85, 105, 255),
        font=desc_font,
    )
    draw.text(
        (80, 428),
        "engineered for production workloads across India and international teams.",
        fill=(71, 85, 105, 255),
        font=desc_font,
    )

    # Bottom Bar / Divider
    draw.line([(80, 508), (1120, 508)], fill=(17, 24, 39, 45), width=1)

    # Domain & Location
    draw.text((80, 540), "jmvertextechnologies.com", fill=(22, 91, 51, 255), font=domain_font)
    draw.text(
        (715, 543),
        "TAMIL NADU, INDIA  ·  PRODUCTION SYSTEMS",
        fill=(100, 116, 139, 255),
        font=meta_font,
    )

    out_path = os.path.join("assets", "images", "og-image.png")
    img.convert("RGB").save(out_path, "PNG", optimize=True)
    print(f"Generated architectural light OG image cleanly at {out_path}")


if __name__ == "__main__":
    create_og_image()
