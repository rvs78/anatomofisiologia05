"""Captura les portades de tools/covers.html a assets/img/*.webp. Ús: python3 tools/covers.py http://localhost:8765"""
import asyncio, sys
from playwright.async_api import async_playwright
from PIL import Image
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 1600, 'height': 800})
        for c, out in [('farmacia', 'portada-farmacia'), ('expedicio', 'portada-expedicio'), ('granrepas', 'portada-granrepas')]:
            await pg.goto(f'{BASE}/tools/covers.html?c={c}')
            await pg.wait_for_selector('body[data-ready]'); await pg.wait_for_timeout(4500)
            await pg.screenshot(path=f'/tmp/{out}.png', clip={'x': 0, 'y': 0, 'width': 1600, 'height': 800})
            Image.open(f'/tmp/{out}.png').convert('RGB').save(f'assets/img/{out}.webp', quality=82)
        await b.close()
asyncio.run(main())
