# 한국어문회 「배정한자 전체 대표훈음 부수 음표 명기본(xls)」(2020-05 갱신, hanja.re.kr 급수별 배정한자 확인) → data/hanja.json
#   8급~5급만: 급수 코드 80 8급 · 72 7급Ⅱ · 70 7급 · 62 6급Ⅱ · 60 6급 · 52 5급Ⅱ · 50 5급 (각 급수 '신습한자')
#   실행: python3 tools/build-data.py   (xlrd 필요)
import json, os, re, xlrd
D = os.path.dirname(os.path.abspath(__file__))
b = xlrd.open_workbook(os.path.join(D, 'kccpt-baejeong-hanja-2020.xls'))
sh = b.sheet_by_name('배정한자')
LEVELS = ['80', '72', '70', '62', '60', '52', '50']
def clean(m):
    # 장단음 표시(:, (:))는 지우고, 여러 훈음은 ' · ' 로. 예: '쇠 금 | 성(姓) 김' → '쇠 금 · 성(姓) 김'
    parts = [re.sub(r'\(:\)|:', '', p).strip() for p in str(m).split('|')]
    return ' · '.join(p for p in parts if p)
# 사용자 요청으로 공식 대표훈음과 다르게 보여 주는 것(공식 자료: 왼쪽 주석)
OVERRIDES = {
    '女': '여자 녀',   # 공식 대표훈음 '계집 녀' — 2026-11-27 사용자 요청으로 변경
}
out = {lv: [] for lv in LEVELS}
for r in range(1, sh.nrows):
    lv = str(sh.cell_value(r, 1)).strip()
    if lv in out:
        h = str(sh.cell_value(r, 2)).strip()
        out[lv].append({'h': h, 'm': OVERRIDES.get(h, clean(sh.cell_value(r, 3)))})
counts = {lv: len(v) for lv, v in out.items()}
assert counts == {'80': 50, '72': 50, '70': 50, '62': 75, '60': 75, '52': 100, '50': 100}, counts
allh = [x['h'] for v in out.values() for x in v]
assert len(allh) == len(set(allh)) == 500
json.dump({'source': '한국어문회 급수별 배정한자(대표훈음) 2020-05 갱신본 — hanja.re.kr', 'levels': out}, open(os.path.join(D, '..', 'data', 'hanja.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
open(os.path.join(D, 'chars.txt'), 'w').write(''.join(allh))
print(counts, 'total', len(allh))
