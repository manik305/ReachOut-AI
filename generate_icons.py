# generate_icons.py - Generate crisp PNG icons for ReachOut AI extension
import os
import struct
import zlib

def make_png(width, height, r, g, b, a=255):
    # Generates a solid RGBA PNG with rounded lightning bolt center
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)

    raw_data = bytearray()
    center_x = width / 2.0
    center_y = height / 2.0
    radius = width / 2.0

    for y in range(height):
        raw_data.append(0) # Filter byte 0 (None)
        for x in range(width):
            # Distance from center
            dx = x - center_x + 0.5
            dy = y - center_y + 0.5
            dist = (dx*dx + dy*dy) ** 0.5

            if dist <= radius:
                # Gradient purple to violet
                factor = (x + y) / (width + height)
                cr = int(99 + factor * (217 - 99))
                cg = int(102 + factor * (70 - 102))
                cb = int(241 + factor * (239 - 241))
                
                # Check if inside lightning bolt polygon (approx)
                nx = (x - center_x) / radius
                ny = (y - center_y) / radius
                
                # Simple lightning bolt shape
                is_bolt = False
                if (-0.3 <= nx <= 0.2 and -0.7 <= ny <= -0.1) or \
                   (-0.4 <= nx <= 0.4 and -0.2 <= ny <= 0.2) or \
                   (-0.1 <= nx <= 0.3 and 0.1 <= ny <= 0.7):
                    is_bolt = True

                if is_bolt:
                    raw_data.extend([255, 255, 255, 255])
                else:
                    raw_data.extend([cr, cg, cb, 255])
            else:
                raw_data.extend([0, 0, 0, 0])

    compressed = zlib.compress(bytes(raw_data))

    png = b'\x89PNG\r\n\x1a\n'
    png += chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', compressed)
    png += chunk(b'IEND', b'')
    return png

os.makedirs('icons', exist_ok=True)
for size in [16, 48, 128]:
    png_data = make_png(size, size, 99, 102, 241)
    with open(f'icons/icon{size}.png', 'wb') as f:
        f.write(png_data)

print("Icons generated successfully in icons/ directory.")
