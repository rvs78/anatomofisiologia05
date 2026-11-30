"""Prova de punta a punta amb Playwright: entra, fa P1 (8 pacients + repte) i P2 (4 estacions + cas integrador),
obre els informes i en desa el PDF. Captures a la carpeta indicada.
Ús: python3 -m http.server 8765 &  python3 tests/e2e.py http://localhost:8765/ shots
"""
import asyncio, sys, os, random
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'shots'
os.makedirs(OUT, exist_ok=True)
random.seed(4)
SHOTS = {}
LANGUI = os.environ.get('LANGUI', 'ca')
TEXT = ("Primer li explicaria amb calma que cal anar al metge perquè hi ha un risc d'infecció o de lesió, "
        "i li donaria consells d'higiene: rentar-se les mans, no compartir tovalloles, mirar-se cada dia i tornar si empitjora.")


async def solve_drag(pg, eng):
    """Prova cada cromo en cada destí fins que encaixa (toc-toc). Els distractors no encaixen enlloc."""
    skip = set()
    for _ in range(120):
        if await eng.query_selector('[data-next]'): return
        chips = [c for c in await eng.query_selector_all('.chip:not(.used)') if (await c.inner_text()) not in skip]
        if not chips: return
        chip = chips[0]
        placed = False
        for t in await eng.query_selector_all('.drop:not(.filled)'):
            await chip.evaluate('c => c.click()')
            await t.evaluate('t => t.dispatchEvent(new MouseEvent("click", {bubbles: true}))')
            await pg.wait_for_timeout(40)
            if await chip.evaluate('c => c.classList.contains("used")'):
                placed = True; break
        if not placed: skip.add(await chip.inner_text())


async def solve_engine(pg, eng):
    if await eng.query_selector('.askpanel'):
        # anamnesi d'una en una: pregunta → resposta (veu) → torna el panell; fins a 3 preguntes o «Ja en tinc prou»
        for k in range(3):
            await pg.wait_for_selector('#askpanel:not([hidden]) .pick, #anamchat [data-next]', timeout=90000)
            if await eng.query_selector('#anamchat [data-next]'): break
            if k == 2 and random.random() < .4 and await eng.query_selector('[data-enough]'):
                await (await eng.query_selector('[data-enough]')).click(); break
            picks = await eng.query_selector_all('#askpanel .pick')
            await picks[random.randrange(len(picks))].click()
            if SHOTS.get('anam') is None: await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}/p1-pregunta.png'); SHOTS['anam'] = 1
        await pg.wait_for_selector('#anamchat [data-next]', timeout=90000)
        await pg.click('#anamchat [data-next]'); return
    if await eng.query_selector('.quizbar'):
        while True:
            opt = await eng.query_selector('.opt:not([disabled])')
            if not opt: break
            await (await eng.query_selector_all('.opt'))[random.randrange(4)].click()
            await pg.click('[data-next]')
            await pg.wait_for_timeout(60)
            if not await pg.query_selector('.quizbar'): return
        return
    if await eng.query_selector('.options.multi'):
        n = int((await (await eng.query_selector('.picked')).inner_text()).split(' de ')[1])
        opts = await eng.query_selector_all('.opt')
        for o in random.sample(opts, n): await o.click()
        await (await eng.query_selector('[data-check]')).click()
    elif await eng.query_selector('.options'):
        opts = await eng.query_selector_all('.opt')
        await opts[random.randrange(len(opts))].click()
    elif await eng.query_selector('.tflist'):
        for li in await eng.query_selector_all('.tflist li'):
            await (await li.query_selector('.tfv' if random.random() < .6 else '.tff')).click()
    elif await eng.query_selector('textarea'):
        p = await eng.query_selector('[name=partner]')
        if p: await p.fill('Company de prova')
        await (await eng.query_selector('textarea')).fill(TEXT)
        await (await eng.query_selector('[data-send]')).click()
        for g in await eng.query_selector_all('.seg'):
            await (await g.query_selector_all('button'))[random.randrange(2)].click()
        await (await eng.query_selector('[data-save]')).click(); return
    elif await eng.query_selector('.region:not(.static)'):
        ids = await eng.eval_on_selector_all('.region:not(.static)', 'rs => [...new Set(rs.map(r => r.dataset.v))]')
        for i in ids:
            if await eng.query_selector('[data-next]'): break
            await eng.eval_on_selector(f'.region[data-v="{i}"]', 'r => r.dispatchEvent(new MouseEvent("click", {bubbles: true}))')
            await pg.wait_for_timeout(30)
    elif await eng.query_selector('.chip'):
        await solve_drag(pg, eng)
    nxt = await eng.wait_for_selector('[data-next]', timeout=8000)
    await nxt.click()


async def run_p1(pg):
    await pg.click('[data-go=p1]')
    for n in range(8):
        await pg.wait_for_selector('#task [data-next]:not([disabled]), #task .picks', timeout=60000)
        if n == 0: await pg.wait_for_timeout(1500); await pg.screenshot(path=f'{OUT}/p1-arribada.png')
        await pg.click('#task [data-next]')          # arribada → anamnesi
        steps = 0
        while True:
            await pg.wait_for_timeout(150)
            if await pg.query_selector('#task .fitxa'): break
            eng = await pg.query_selector('#task .engine')
            if n == 0 and steps in (1, 2, 3): await pg.screenshot(path=f'{OUT}/p1-pas{steps}.png')
            await solve_engine(pg, eng); steps += 1
        if n == 0: await pg.screenshot(path=f'{OUT}/p1-fitxa.png')
        await pg.click('#task .fitxa [data-next]')
    await pg.wait_for_selector('#task .quizbar', timeout=60000)
    await solve_engine(pg, await pg.query_selector('#task .engine'))
    await pg.click('#task [data-rep]')


async def run_p2(pg):
    await pg.click('[data-go=p2]')
    for sid in ['ra1', 'ra2', 'ra3', 'ra4', 'boss']:
        await pg.wait_for_selector(f'.stop[data-st={sid}]')
        if sid == 'ra1': await pg.screenshot(path=f'{OUT}/p2-mapa.png')
        await pg.click(f'.stop[data-st={sid}]')
        k = 0
        while True:
            await pg.wait_for_timeout(120)
            if await pg.query_selector('.insignia'): break
            eng = await pg.query_selector('#task .engine')
            if await eng.query_selector('.fitxagrid') or await eng.query_selector('video') or await eng.query_selector('.chat'):
                if sid == 'ra1' and k == 0: await pg.screenshot(path=f'{OUT}/p2-fitxa.png', full_page=True)
                await pg.click('#task [data-next]'); k += 1; continue
            if sid in ('ra1', 'ra2', 'ra4') and k in (2, 3): await pg.screenshot(path=f'{OUT}/p2-{sid}-{k}.png', full_page=True)
            await solve_engine(pg, eng); k += 1
        if sid == 'ra4': await pg.screenshot(path=f'{OUT}/p2-insignia.png')
        await pg.click('#task [data-map]')
    await pg.click('[data-rep]')


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        MOBILE = os.environ.get('MOBILE') == '1'
        pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2) if MOBILE else await b.new_context(viewport={'width': 1440, 'height': 900})).new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None)
        await pg.goto(URL)
        await pg.evaluate('localStorage.clear()'); await pg.reload()
        await pg.wait_for_selector('.langpick'); await pg.screenshot(path=f'{OUT}/idioma.png')
        await pg.click(f'[data-lang={LANGUI}]'); await pg.wait_for_selector('#login')
        await pg.evaluate('localStorage.setItem("granrepas-veu", "off")')
        await pg.fill('[name=name]', 'Alumna Prova'); await pg.fill('[name=email]', 'alumna.prova@isvh.cat')
        await pg.fill('[name=password]', 'alumnesfar')
        await pg.click('#login [type=submit]'); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{OUT}/instruccions.png'); await pg.keyboard.press('Escape'); await pg.wait_for_selector('.modalwrap', state='detached')
        # consulta entre iguals
        async def tool(t):
            m = await pg.query_selector('#tools [data-t=menu]')
            if m and await m.is_visible() and not await pg.query_selector('#tools.open'): await m.click()
            await pg.click(f'#tools [data-t={t}]'); await pg.wait_for_timeout(250)
        await tool('peer'); await pg.wait_for_selector('.modal [name=with]'); await pg.fill('.modal [name=with]', 'Marta'); await pg.fill('.modal [name=what]', 'Diferència entre signe i símptoma'); await pg.click('.modal [data-ok]'); await pg.wait_for_selector('.modalwrap', state='detached')
        await run_p1(pg)
        await pg.wait_for_selector('.report'); await pg.wait_for_timeout(600)
        # coavaluació: una pestanya per consulta; sense omplir-la el PDF no surt
        await pg.evaluate("() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; }; }")
        await pg.click('[data-pdf]'); await pg.wait_for_timeout(200)
        if await pg.evaluate('window.__printed || 0'): errs.append('PDF sense coavaluació')
        f = '[data-cpanel]:not([hidden])'
        await pg.check(f'{f} input[name=ca][value="0"]'); await pg.check(f'{f} input[name=cb][value="1"]'); await pg.fill(f'{f} [name=ctaula]', '2')
        await pg.fill(f'{f} [name=cwhy]', "M'ho ha explicat amb un exemple de la pell.")
        await pg.click(f'{f} [data-csaveprint]'); await pg.wait_for_timeout(500)
        if not await pg.evaluate('window.__printed || 0'): errs.append('el PDF no surt després de la coavaluació')
        ovf = await pg.evaluate("() => { const W = document.documentElement.clientWidth; if (innerWidth > W + 2) return ['innerWidth ' + innerWidth]; return [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > W + 2).slice(0, 6).map(e => e.tagName + '.' + e.className + ':' + Math.round(e.getBoundingClientRect().right)); }")
        if ovf: errs.append('desbordament horitzontal: ' + ', '.join(ovf))
        await pg.screenshot(path=f'{OUT}/informe-p1.png', full_page=True)
        await pg.pdf(path=f'{OUT}/informe-p1.pdf', format='A4', print_background=True)
        await tool('home')
        await run_p2(pg)
        await pg.wait_for_selector('.report'); await pg.wait_for_timeout(600)
        await pg.pdf(path=f'{OUT}/informe-p2.pdf', format='A4', print_background=True)
        await tool('stats'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/estadistiques.png')
        await pg.keyboard.press('Escape'); await tool('home'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/inici.png')
        grade = await pg.evaluate('JSON.parse(localStorage.getItem("far-granrepas-v2:alumna.prova@isvh.cat")).log.length')
        print('entrades al registre:', grade)
        print('IDIOMA:', LANGUI, '· ERRORS:', errs[:10] if errs else 'cap')
        await b.close()
        if errs: sys.exit(1)

asyncio.run(main())
