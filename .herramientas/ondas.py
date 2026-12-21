# Saca la forma de onda de cada episodio del feed y la guarda en assets/ondas.json
# (200 barras por episodio, de 0 a 100). Correrlo cada vez que salga un episodio nuevo:
#   python .herramientas/ondas.py RUTA_A_FFMPEG
# Los episodios que ya están en el archivo no se vuelven a bajar.
import wave, json, os, re, subprocess, sys, tempfile, urllib.request, array, html

FFMPEG = sys.argv[1] if len(sys.argv) > 1 else 'ffmpeg'
BARRAS = 200
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
destino = os.path.join(raiz, 'assets', 'ondas.json')
ondas = json.load(open(destino, encoding='utf8')) if os.path.exists(destino) else {}

req = urllib.request.Request('https://feeds.captivate.fm/breakdown-sessions/', headers={'User-Agent': 'Mozilla/5.0'})
feed = urllib.request.urlopen(req).read().decode('utf8')
for item in re.findall(r'<item>(.*?)</item>', feed, re.S):
    link = re.search(r'<link>(.*?)</link>', item, re.S)
    slug = [p for p in html.unescape(link.group(1)).replace('<![CDATA[', '').replace(']]>', '').strip().split('/') if p][-1] if link else ''
    url = re.search(r'<enclosure[^>]*url="([^"]+)"', item).group(1)
    if not slug or slug in ondas:
        continue
    with tempfile.TemporaryDirectory() as tmp:
        mp3 = os.path.join(tmp, 'ep.mp3')
        urllib.request.urlretrieve(html.unescape(url), mp3)
        wav = os.path.join(tmp, 'ep.wav')
        subprocess.run([FFMPEG, '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '2000', '-c:a', 'pcm_s16le', wav], check=True)
        with wave.open(wav) as w:
            muestras = array.array('h', w.readframes(w.getnframes()))
    paso = max(1, len(muestras) // BARRAS)
    rms = []
    for i in range(BARRAS):
        trozo = muestras[i * paso:(i + 1) * paso] or array.array('h', [0])
        rms.append((sum(x * x for x in trozo) / len(trozo)) ** 0.5)
    tope = sorted(rms)[int(len(rms) * 0.98)] or 1
    ondas[slug] = [max(4, min(100, round(v / tope * 100))) for v in rms]
    print('listo', slug, flush=True)
    json.dump(ondas, open(destino, 'w', encoding='utf8'), separators=(',', ':'))
json.dump(ondas, open(destino, 'w', encoding='utf8'), separators=(',', ':'))
print('total', len(ondas))
