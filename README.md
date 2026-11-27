# 한자 급수 공부

8급~5급(8·7Ⅱ·7·6Ⅱ·6·5Ⅱ·5급) 한자를 **카드 넘기기**와 **4지선다**로 공부하는 PWA. 기록은 남기지 않는다.

- 자료: 한국어문회 「급수별 배정한자(대표훈음)」 2020-05 갱신본 엑셀(hanja.re.kr) → `tools/build-data.py` → `data/hanja.json`
  (8급 50 · 7Ⅱ 50 · 7 50 · 6Ⅱ 75 · 6 75 · 5Ⅱ 100 · 5 100 = 500자, 장단음 표시 제거)
- 한자 글꼴: Noto Serif KR(OFL)에서 500자만 뽑은 `assets/hanja-serif.woff2` — 한국 표준 자형
- 아이콘: 漢, LXGW WenKai TC(OFL) 붓글씨체로 그린 PNG
- 설정(넘김 2·5·10초, 범위)만 이 기기 localStorage. 새 버전: `sw.js` CACHE 와 `?v=` 함께 올리기
