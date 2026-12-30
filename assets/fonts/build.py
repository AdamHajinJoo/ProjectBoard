# 보드에 실제로 나오는 글자만 담은 첫 화면용 글꼴(board.woff2)과 pretendard.css를 다시 만든다.
# 글자를 새로 써도 꼭 돌릴 필요는 없다. board.woff2에 없는 글자는 subset/의 조각에서 자동으로 불러온다.
# 준비: npm pack pretendard@1.3.9 && tar xzf pretendard-1.3.9.tgz && pip install fonttools brotli
# 실행: python3 assets/fonts/build.py package/dist/web/variable
import re, sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
src, here = Path(sys.argv[1]), Path(__file__).parent
chars = {ord(c) for c in (here.parent.parent / 'index.html').read_text()} | set(range(0x20, 0x7f))
font = TTFont(src / 'woff2/PretendardVariable.woff2')
chars &= set(font.getBestCmap())
instantiateVariableFont(font, {'wght': (400, 400, 700)}, inplace=True)
opts = subset.Options(flavor='woff2', layout_features=['kern', 'ccmp', 'locl', 'mark', 'mkmk'])
s = subset.Subsetter(opts); s.populate(unicodes=chars); s.subset(font)
subset.save_font(font, here / 'board.woff2', opts)
css = (src / 'pretendardvariable-dynamic-subset.css').read_text().replace('./woff2-dynamic-subset/', 'subset/')
css = '/* Pretendard 1.3.9, SIL Open Font License 1.1 (LICENSE.txt). build.py가 만든 파일. */\n' + ''.join(re.sub(r'\s+', ' ', f) + '\n' for f in re.findall(r'@font-face \{.*?\}', css, re.S))
# 나중에 적은 규칙이 이기므로 보드 글자는 맨 끝의 board.woff2 하나로 받는다. 굵기 범위도 조각과 같게 적어야 한 글꼴로 묶여 조각을 받지 않는다.
ranges, run = [], []
for c in sorted(chars) + [None]:
    if run and c != run[-1] + 1:
        ranges.append(f'U+{run[0]:x}' + (f'-{run[-1]:x}' if len(run) > 1 else '')); run = []
    run.append(c)
css += "@font-face { font-family: 'Pretendard Variable'; font-style: normal; font-display: swap; font-weight: 45 920; src: url(board.woff2) format('woff2-variations'); unicode-range: " + ', '.join(ranges) + '; }\n'
(here / 'pretendard.css').write_text(css)
print(len(chars), 'chars', (here / 'board.woff2').stat().st_size, 'bytes')
