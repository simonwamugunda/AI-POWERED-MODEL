from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SIZE = 512
image = Image.new('RGBA', (SIZE, SIZE), (255, 255, 255, 0))
draw = ImageDraw.Draw(image)
draw.ellipse((18, 18, 494, 494), fill='#FFFFFF', outline='#0D5B34', width=14)
draw.ellipse((42, 42, 470, 470), outline='#21864B', width=9)

font_path = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
regular_path = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
title_font = ImageFont.truetype(font_path, 49)
band_font = ImageFont.truetype(font_path, 25)
symbol_font = ImageFont.truetype(regular_path, 196)

# Green headline and blue lower ribbon echo the supplied recycling badge.
draw.text((256, 111), 'RECYCLE', font=title_font, fill='#176A39', anchor='mm')
draw.rounded_rectangle((43, 343, 469, 427), radius=34, fill='#174E8B')
draw.text((256, 386), 'WASTE MANAGEMENT', font=band_font, fill='#FFFFFF', anchor='mm')

# The familiar recycling mark is the focal point of the badge.
draw.ellipse((112, 159, 400, 353), fill='#F5FAF6')
draw.text((256, 253), '♻', font=symbol_font, fill='#21864B', anchor='mm')

image.save(ROOT / 'assets' / 'recycle-logo.png')
image.resize((1024, 1024), Image.Resampling.LANCZOS).save(
    ROOT / 'ios' / 'SortIQNative' / 'Images.xcassets' / 'AppIcon.appiconset' / 'AppIcon.png'
)

# Produce Android legacy launcher icons from the same artwork.
res = ROOT / 'android' / 'app' / 'src' / 'main' / 'res'
for density, size in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    folder = res / f'mipmap-{density}'
    folder.mkdir(parents=True, exist_ok=True)
    icon = image.resize((size, size), Image.Resampling.LANCZOS)
    icon.save(folder / 'ic_launcher.png')
    icon.save(folder / 'ic_launcher_round.png')
