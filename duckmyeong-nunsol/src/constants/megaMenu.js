// 상단 '전체 카테고리'를 누르면 열리는 큰 메뉴(메가메뉴) 데이터
// 레퍼런스: 이미지/래퍼런스_2차 카테고리.png
//
// 왼쪽 목록 1줄 = 1차 분류
//   brands     : 왼쪽에 보여줄 브랜드 로고 (BRANDS의 id). 비어 있으면 로고 자리를 비워 둠
//   categoryId : 이미 사이트에 있는 분류(CATEGORIES)와 연결. 누르면 그 분류 상품 목록(또는 상세 페이지)으로 이동
//                없으면 첫 번째 2차 분류 페이지로 이동
//   sourceId   : 기존 쇼핑몰의 1차 분류 번호 (https://mitutoyosquare.com/shop/list-{sourceId})
//
// 오른쪽 2차 분류 목록은 categoryTree.json에서 sourceId로 찾아서 보여줌
//   → categoryTree.json은 scripts/scrape-categories.mjs가 기존 쇼핑몰을 읽어서 만듦 (직접 고치지 말고 스크립트를 다시 실행)
//   2차 분류를 누르면 그 분류 페이지(#/category/{2차 번호})로 이동
import CATEGORY_TREE from './categoryTree.json'

// 2차 분류 카드 사진: 기존 쇼핑몰 사진은 한 장에 제품이 여러 개 붙어 있는 경우가 많아, 대표 제품 1개만
// 남도록 잘라서 assets/category/level2/{2차 분류 번호}.jpg 로 미리 만들어 둠 (외측 마이크로미터(40)는
// 전용 팁 사진(assets/category/tip)을 따로 쓰므로 여기 대상이 아님). 없는 분류는 기존 사진(child.image) 그대로 씀
const LEVEL2_IMAGES = import.meta.glob('../assets/category/level2/*.jpg', { eager: true, import: 'default' })
const getLevel2Image = (id) => LEVEL2_IMAGES[`../assets/category/level2/${id}.jpg`] ?? null

export const MEGA_MENU_CATEGORIES = [
  { id: 'equipment', sourceId: '10', name: '측정장비', brands: ['mitutoyo'], categoryId: 'equipment' },
  { id: 'optical', sourceId: '20', name: '광학측정', brands: ['mitutoyo'], categoryId: 'optical' },
  { id: 'caliper', sourceId: '30', name: '캘리퍼스 측정', brands: ['mitutoyo'], categoryId: 'caliper' },
  { id: 'micrometer', sourceId: '40', name: '외측 마이크로미터', brands: ['mitutoyo'], categoryId: 'micrometer' },
  { id: 'indicator', sourceId: '50', name: '인디게이터 측정', brands: ['mitutoyo'], categoryId: 'indicator' },
  { id: 'bore', sourceId: '60', name: '내측/내경 마이크로미터류', brands: ['mitutoyo'], categoryId: 'bore' },
  { id: 'height', sourceId: '70', name: '높이/깊이 측정', brands: ['mitutoyo'], categoryId: 'height' },
  { id: 'sensor', sourceId: '80', name: '정밀센서 측정', brands: ['mitutoyo'] },
  { id: 'reference', sourceId: '90', name: '기준/규범 측정', brands: ['mitutoyo'], categoryId: 'reference' },
  { id: 'data-system', sourceId: 'a0', name: '데이터 시스템', brands: ['mitutoyo'] },
  // 1차 분류 이름 '나사/한계 게이지' → '나사게이지'로 변경 — 사장님 피드백(2026-12-23)
  { id: 'thread-gauge', sourceId: 'b0', name: '나사게이지', brands: ['shs', 'sk'] },
  { id: 'pin-gauge', sourceId: 'c0', name: '핀/링/한계 게이지', brands: ['sk'] },
  { id: 'angle', sourceId: 'd0', name: '규범/각도 측정', brands: ['sk'] },
  { id: 'hardness', sourceId: 'e0', name: '광학/경도 측정', brands: ['sk'] },
  { id: 'torque', sourceId: 'f0', name: '토크렌치', brands: ['tohnichi'] },
  { id: 'magnetic', sourceId: 'g0', name: '마그네틱기기', brands: ['kanetec'] },
  { id: 'environment', sourceId: 'h0', name: '환경/측량계측기', brands: [] },
  { id: 'electric', sourceId: 'i0', name: '전기/전자계측기', brands: [] },
  { id: 'accessory', sourceId: 'j0', name: '측정보조구', brands: [] },
  { id: 'tap', sourceId: 'k0', name: '탭/다이스', brands: [] },
  { id: 'drill', sourceId: 'l0', name: '드릴', brands: ['dormer'] },
  { id: 'reamer', sourceId: 'm0', name: '센터/항공/리머', brands: ['dormer'] },
  { id: 'endmill', sourceId: 'n0', name: '엔드밀/커터', brands: ['dormer'] },
]

// 기존 쇼핑몰 분류 그림 중 이름 글자만 있고 제품 사진 부분이 비어 있는 것 (2026-12-03, 2차 140개 검사)
// → 사진 없음으로 처리해서 회색 이미지 칸을 보여줌
const BLANK_IMAGE_IDS = new Set(['10d0']) // 측정장비 > 액세서리

// 외측 마이크로미터(40) 2차 분류 디자인 피드백(2026-12-16) 반영: 이름만 바꾸는 것과, 2개를 1개로 합치는 것
//   - 디지매틱-표준외측(4010)·디지매틱-전용외측(4020): '디지매틱' 삭제
//   - 마이크로미터-기타제품(40k0): '악세서리'로 변경
//   - 전용 마이크로미터(40g0): '기타'로 변경 (40k0에 합쳐져 있었는데, 서로 다른 내용이 한 칸에 섞여
//     보이는 문제로 분리함 — 2026-12-17 피드백)
// 인디게이터측정(50) 2차 분류 피드백(2026-12-17): 1차 분류 이름('인디게이터 측정')과 겹치는
// '인디게이터' 글자가 카드 이름에도 또 들어가 너무 길어지는 분류들에서 그 글자만 뺌
//   - 디지매틱 인디게이터(5010) → '디지매틱'
//   - 인디게이터 검사기(5050) → '검사기'
//   - 인디게이터-부속품(50a0) → '부속품'
// 외측 마이크로미터(40) 2차 분류 피드백(2026-12-21): 위와 같은 이유로, 1차 분류 이름과 겹치는
// '마이크로미터' 글자가 남아있던 나머지 2차 분류 이름에서도 그 글자를 뺌. 4050('캘리퍼 마이크로미터'로
// 표시해 온 2026-12-18 피드백 예외)도 같은 요청으로 '캘리퍼'로 통일
// 캘리퍼스측정(30) 2차 분류 피드백(2026-12-21): 같은 이유로, 1차 분류 이름('캘리퍼스 측정')과
// 겹치는 '캘리퍼스' 글자를 2차 분류 이름에서 뺌
//   - 버니어 캘리퍼스(3040) → '버니어', 다이얼 캘리퍼스(3050) → '다이얼'
//   - 롱죠 캘리퍼스(3060) → '롱죠', 특수 캘리퍼스(30i0) → '특수'
export const LEVEL2_RENAME = {
  '4010': '표준외측',
  '4020': '퀀터외측',
  '4050': '캘리퍼',
  '4040': '앤빌 교환',
  '4060': '블레이드',
  '4070': '스플라인',
  '4080': '포인트',
  '4090': '튜브',
  '40a0': '디스크',
  '40b0': '기어 이 두께',
  '40c0': '나사',
  '3040': '버니어',
  '3050': '다이얼',
  '3060': '롱죠',
  '30i0': '특수',
  '40d0': 'V 앤빌',
  '40e0': '유니',
  '40f0': '시트메탈',
  '40g0': '기타',
  '40h0': '디지매틱 토크조정',
  '40i0': '합불판정',
  '40j0': '헤드',
  '40k0': '악세서리',
  '5010': '디지매틱',
  '5050': '검사기',
  '50a0': '부속품',
  // SHS 나사/한계 게이지(b0) 2차 분류 이름에는 1차 분류 이름과 겹치는 '나사게이지' 글자가 들어있어 뺌
  // (한계 게이지는 '나사게이지'라는 글자가 없어 그대로 둠) — 2026-12-23 피드백
  // (미터(b010)·관용 데이퍼(b020)·관용 평행(b030)은 M/M(ISO)·PT/NPT/... 등으로 쪼개져서
  // 이 이름을 안 씀 — LEVEL2_SPLIT_INTO 참고)
  'b070': '헬리코일',
  'b080': '좌',
  'b090': '휘트워드',
}

// 단종된 2차 분류: 목록에서 아예 뺌 (디지매틱 솔라형(3030)·다이얼 캘리퍼 게이지(60e0)는 상품이 없는
// 채로 남아있었는데 단종됐다고 확인돼서 뺌 — 2026-12-17 피드백. 좌 나사게이지(b080)·휘트워드
// 나사게이지(b090)도 실제 사이트에 상품이 등록돼 있지 않아 뺌 — 2026-12-23 피드백. GO/NO측
// 나사게이지(b060)도 실제 사이트에 등록된 상품이 없어 뺌 — 2026-12-23 피드백.
// 한계 게이지(b0a0)는 상품이 14개 있지만 삭제하라는 사장님 피드백(2026-12-24)으로 뺌.
// 유니파이 나사-MIL규격(b050)은 한 번 같은 이유로 뺐었는데, UNJC/UNJF/UNJEF/UNJ로 쪼개서
// 유니파이-ANSI 밑에 '유니파이-MIL' 테마로 따로 보여 달라는 피드백(2026-12-24)으로 되살려
// LEVEL2_SPLIT_INTO.b050으로 옮김 — 상품은 아직 0개)
// 내측/보어 측정(60)은 사장님 레퍼런스가 468·568·368·145/345 네 칸까지만 그려져 있고(시간이 없어서
// 511=보어 게이지는 못 그렸을 뿐, 5번째 칸으로 넣어 달라고 확인함) 그 뒤는 레퍼런스 범위 밖이라는
// 피드백(2026-12-28)으로, 레퍼런스에 없는 나머지 2차 분류(핀홀형 6050·내측 연장 마이크로미터 60b0·
// 싱글로드형 60c0·내경측정-기타제품 60f0·홀 테스트-악세서리 60g0·보어 게이지-악세서리 60h0·마이크로미터
// 부속품 60i0)를 목록에서 뺌. 177(마스터링·셋팅 링, 60d0)은 여기서 빼는 대신 LEVEL2_MERGE_INTO로
// 6060·6090에 합쳐서 각 칸 4번째 줄로 보여줌(그 피드백 받고 다시 확인된 레퍼런스 내용이라 — 2026-12-28)
const LEVEL2_DISCONTINUED = new Set([
  '3030', '60e0', 'b060', 'b080', 'b090', 'b0a0',
  '6050', '60b0', '60c0', '60f0', '60g0', '60h0', '60i0',
])

// 3차 분류(세부 분류) 이름에 2차 분류 이름과 겹치는 글자가 있으면 빼서 안 보이게 함: 고객이 2차에서
// 이미 그 분류를 눌러 들어왔으니 다시 안 보여줘도 됨 (예: '블레이드' 2차 분류 안의 3차 분류
// '디지매틱 블레이드-0.75T' → '디지매틱-0.75T', '디지매틱 방수형' 2차 분류 안의 '방수 경제형' →
// '경제형') — 2026-12-23 피드백
// 글자 앞뒤가 공백·하이픈·끝일 때만 빼서('다이얼형'처럼 겹쳐 붙은 한 단어는 그대로 둠), 뗀 자리의
// 남은 공백·하이픈은 자연스럽게 정리함
// '˚'(도 기호)도 경계로 봄: '15˚/30˚포인트'처럼 기호 바로 뒤에 겹치는 글자가 붙어있는 경우가 있어서
const isNameBoundary = (char) => char === undefined || char === ' ' || char === '-' || char === '˚'

const stripOnce = (name, needle) => {
  const index = name.indexOf(needle)
  if (index === -1) return name
  if (!isNameBoundary(name[index - 1]) || !isNameBoundary(name[index + needle.length])) return name
  const stripped = name.slice(0, index) + name.slice(index + needle.length)
  return stripped.replace(/\s*-\s*/g, '-').replace(/\s{2,}/g, ' ').trim().replace(/^-+|-+$/g, '')
}

// 2차 제목이 '~형/~식/~용/~기'로 끝나면(예: '방수형') 그 접미사를 뗀 말('방수')도 후보에 넣음:
// 3차 분류 이름엔 접미사 없이 짧게만 적힌 경우가 많아서('방수 경제형')
const NAME_SUFFIXES = ['형', '식', '용', '기']
const titleWordCandidates = (title) => {
  const words = title.split(' ').filter(Boolean)
  const candidates = [...words]
  words.forEach((word) => {
    NAME_SUFFIXES.forEach((suffix) => {
      if (word.endsWith(suffix) && word.length > suffix.length + 1) candidates.push(word.slice(0, -suffix.length))
    })
  })
  return [...new Set(candidates)].sort((a, b) => b.length - a.length)
}

// 제목 단어가 사실은 모델 라인/제품 코드라서('CRYSTA-APEX V', 'RA-10') 단어 단위로 빼면 오히려
// 식별자가 깨지는 분류: 제목 전체 문구가 그대로 들어있을 때만 빼고, 단어 단위까지는 안 감
const WORD_STRIP_EXCLUDED_IDS = new Set(['1020', '10b0'])

// 2차 분류 이름('유니')을 빼도 1차 분류 이름('외측 마이크로미터')과 겹치는 글자가 남는 경우: 유니
// 마이크로미터(40e0)는 '유니'를 빼도 '마이크로미터'가 남아서 요청으로 추가로 뺌 — 2026-12-23 피드백
const EXTRA_STRIP_WORDS_BY_ID = { '40e0': '마이크로미터' }

export const stripRedundantSubName = (name, categoryTitle, categoryId) => {
  let result = name
  if (categoryTitle) {
    const wholeStripped = stripOnce(result, categoryTitle)
    if (wholeStripped !== result) {
      result = wholeStripped
    } else if (!WORD_STRIP_EXCLUDED_IDS.has(categoryId)) {
      for (const word of titleWordCandidates(categoryTitle)) {
        const next = stripOnce(result, word)
        if (next !== result) {
          result = next
          break
        }
      }
    }
  }
  const extraWord = EXTRA_STRIP_WORDS_BY_ID[categoryId]
  return extraWord ? stripOnce(result, extraWord) : result
}

// 합쳐지는 분류(key) → 합쳐질 곳(value). 목록에서는 key가 사라지고 value 카드 하나로 보임
//   - 디지매틱-표준외측(4010) + 표준 외측 마이크로미터(4030) → 표준외측 하나로
//   - 핀/링/한계 게이지(c0)는 핀게이지 세트(c020)·단품(c030)·특수 세트/단품(c040) 세 분류를 재질·용도
//     기준으로 다시 나눠 달라는 피드백(2026-12-24)으로, c030·c040을 c020에 합친 뒤 LEVEL2_SPLIT_INTO로 재분할
// 실제 상품 데이터 병합은 hooks/useCategoryPage.js(LEVEL2_MERGE_SOURCES) 참고
// 내측/보어 측정(60) 2차 분류 재구성(2026-12-28 피드백, 참고 이미지 '내측보어 사장님.png'): 468(홀 테스터
//   3점식)·568(보어매틱 3점식)·368(홀 테스터 2,3점식)·145/345(내측 마이크로)·511(보어 게이지, 사장님이
//   시간이 없어 그리진 못했지만 같은 4칸 구조라 같이 넣은 다섯 번째 묶음) 다섯 묶음으로 보여 달라는 요청.
//   368은 표준형(6070)·경제형(6080) 두 분류가 나뉘어 있던 걸 하나로 합친 뒤 재분할, 511도 표준형(6010)·
//   블라인드형(6020)·숏레그형(6030)·마이크로헤드형(6040) 네 분류를 하나로 합친 뒤 재분할(핀홀형 6050/526은
//   시리즈가 달라 이 묶음엔 안 넣음 — LEVEL2_SPLIT_INTO 참고)
export const LEVEL2_MERGE_INTO = {
  '4030': '4010',
  c030: 'c020',
  c040: 'c020',
  '6080': '6070',
  '6020': '6010',
  '6030': '6010',
  '6040': '6010',
  // 177(마스터링·셋팅 링, 60d0)은 사장님 레퍼런스에서 468·568 두 칸 모두의 4번째 줄로 쓰여서, 한 분류가
  // 서로 다른 두 칸에 나눠 들어가야 함 — 값을 배열로 둬서 여러 target에 동시에 합쳐지게 함(2026-12-28)
  '60d0': ['6060', '6090'],
}

// LEVEL2_MERGE_INTO를 반대로 뒤집음: 합쳐질 곳(target) → 합쳐지는 분류 번호들. target이 배열이면(60d0처럼
// 여러 칸에 동시에 합쳐지는 경우) 그 각각에 다 등록함
export const LEVEL2_MERGE_SOURCES = Object.entries(LEVEL2_MERGE_INTO).reduce((acc, [source, target]) => {
  const targets = Array.isArray(target) ? target : [target]
  targets.forEach((oneTarget) => {
    acc[oneTarget] = [...(acc[oneTarget] ?? []), source]
  })
  return acc
}, {})

// 쪼개지는 분류(key) → 그 자리에 대신 보여줄 가상 2차 분류 여러 개. 목록에서는 key가 사라지고
// 여기 적은 칸들로 나뉘어 보임 (merge의 반대) — SHS 나사게이지(b0)의 '유니파이 나사-ANSI규격'(b040)은
// 그 안에 UNC·UNF·UNEF·UN·UNS 다섯 가지 피치 체계가 3차 분류로 섞여 있는데, 3차가 아니라 2차에서
// 먼저 골라야 한다는 사장님 피드백(2026-12-23)으로 쪼갬. 이때는 UNS(7개)가 표준 피치표 대신 특수
// 피치를 쓴다는 점에서 UN과 같은 성격이고 개수도 적어 따로 칸을 안 만들고 UN에 합쳤었는데,
// 2026-12-24 피드백으로 UNS도 별도 칸으로 분리(UNC·UNF·UNEF·UN·UNS 모두 플러그/링 2칸씩, 총 10칸).
// 그룹 소제목도 이때 '유니파이' → '유니파이-ANSI'로 변경.
// 관용 데이퍼(b020)·관용 평행(b030)도 3차가 PT/NPT/...·PF/G/...처럼 서로 다른 이름의 규격이라
// 같은 방식으로 쪼갬(2026-12-23 피드백, 유니파이와 같은 패턴). 미터 나사게이지(b010)는 3차가 전부
// 'M' 하나뿐이라 처음엔 그대로 뒀는데, 2차에 'M' 카드 하나만 외따로 있으면 그 줄 나머지 칸이 비어
// 보인다는 지적(2026-12-23)으로, 그나마 기준이 뚜렷한 규격 차이(ISO규격 표시 유무)로 2칸만 나눔
// subIds: 실제 상품 데이터(xxxx.json)의 3차 분류 번호 중 그 칸에 속하는 것들. productCount는
// 2026-12-23에 그 상품을 subId별로 세어서 더한 값(각 분류의 합이 원래 분류 전체 상품 수와 같음:
// b040 22+16+20+19+12+11+39+28+5+2=174, b020 22+22+3+3=50, b030 25+8+2+1+1=37, b010 261+46=307)
// stripPrefixes: 3차 분류 이름 맨 앞의 'UNC나사-'류 접두사(이미 2차 이름으로 나타나서 중복) 제거용
// groupLabel: 쪼개진 칸들이 원래 한 분류였다는 걸 2차 목록에서 알아볼 수 있게, 묶어서 보여줄 소제목
// (CategoryGroupPage의 buildLevel2Cells가 이 값이 같은 연속된 칸들 앞에 소제목 한 줄을 끼워 넣음) — 2026-12-23 피드백
export const LEVEL2_SPLIT_INTO = {
  // M(b010-m)을 플러그/링 카드 둘로 나눔(2026-12-24 피드백, 플러그는 암나사 검사용·링은 수나사
  // 검사용이라 용도가 아예 달라 급수보다 먼저 구분). splitLabel이 있으면 카드에 'M | 플러그'처럼
  // 세로 구분선으로 나뉜 두 칸을 보여줌(CategoryGroupPage의 SplitLabelCard). 1급·3급(b01070·b01080)은
  // 원래 사이트에도 플러그/링이 안 나뉘어 하나로 등록돼 있고 실제 상품도 0개라 어느 쪽에도 안 넣고 뺌
  // 3차 분류 이름에서 '플러그/'·'링/'까지 통째로 뗌: 이미 'M | 플러그' 카드를 눌러 들어왔으니
  // 3차 목록에 또 '플러그'라고 반복해 보여줄 필요가 없음 — 2026-12-24 피드백
  b010: [
    {
      id: 'b010-m-plug',
      name: '플러그',
      productCount: 147,
      subIds: ['b01010', 'b01020'],
      stripPrefixes: ['M 2급-플러그/M'],
      groupLabel: '미터',
      splitLabel: { family: 'M', part: '플러그' },
    },
    {
      id: 'b010-m-ring',
      name: '링',
      productCount: 114,
      subIds: ['b01030', 'b01040'],
      stripPrefixes: ['M 2급-링/M'],
      groupLabel: '미터',
      splitLabel: { family: 'M', part: '링' },
    },
    // M(ISO)도 M과 같은 원리로 플러그/링 분할 카드 적용(2026-12-24 피드백)
    { id: 'b010-m-iso-plug', name: '플러그', productCount: 31, subIds: ['b01050'], stripPrefixes: ['M 2급-플러그/'], groupLabel: '미터', splitLabel: { family: 'M(ISO)', part: '플러그' } },
    { id: 'b010-m-iso-ring', name: '링', productCount: 15, subIds: ['b01060'], stripPrefixes: ['M 2급-링/'], groupLabel: '미터', splitLabel: { family: 'M(ISO)', part: '링' } },
  ],
  // 유니파이(소제목은 '유니파이-ANSI'로 변경, 2026-12-24 피드백)·관용 데이퍼·관용 평행도 M과 같은 원리로
  // 플러그/링 분할 카드 적용(2026-12-24 피드백).
  // 플러그/링 짝이 없는 건(NPSM·NPSF — 플러그만 있음) 그대로 단일 카드로 둠
  b040: [
    { id: 'b040-unc-plug', name: '플러그', productCount: 22, subIds: ['b04010'], stripPrefixes: ['UNC나사-2급-플러그/', 'UNC-2급-플러그/'], groupLabel: '유니파이-ANSI', columnGroup: '유니파이', splitLabel: { family: 'UNC', part: '플러그' } },
    { id: 'b040-unc-ring', name: '링', productCount: 16, subIds: ['b04020'], stripPrefixes: ['UNC나사-2급-링/', 'UNC-2급-링/'], groupLabel: '유니파이-ANSI', columnGroup: '유니파이', splitLabel: { family: 'UNC', part: '링' } },
    { id: 'b040-unf-plug', name: '플러그', productCount: 20, subIds: ['b04030'], stripPrefixes: ['UNF나사-2급-플러그/'], groupLabel: '유니파이-ANSI', columnGroup: '유니파이', splitLabel: { family: 'UNF', part: '플러그' } },
    { id: 'b040-unf-ring', name: '링', productCount: 19, subIds: ['b04040'], stripPrefixes: ['UNF나사-2급-링/'], groupLabel: '유니파이-ANSI', columnGroup: '유니파이', splitLabel: { family: 'UNF', part: '링' } },
    { id: 'b040-unef-plug', name: '플러그', productCount: 12, subIds: ['b04050'], stripPrefixes: ['UNEF나사-2급-플러그/', 'UNEF-2급-플러그/'], groupLabel: '유니파이-ANSI', columnGroup: '유니파이', splitLabel: { family: 'UNEF', part: '플러그' } },
    { id: 'b040-unef-ring', name: '링', productCount: 11, subIds: ['b04060'], stripPrefixes: ['UNEF나사-2급-링/', 'UNEF-2급-링/'], groupLabel: '유니파이-ANSI', columnGroup: '유니파이', splitLabel: { family: 'UNEF', part: '링' } },
    // UN과 UNS는 이름이 겹쳐 보이지만(둘 다 'UN...나사') 실제로는 subId가 다른 별개 규격(UN: b04070/b04080,
    // UNS: b04090/b040a0)이라 2026-12-24 피드백으로 분리. 그 전에는 UNS(플러그5+링2=7개)를 개수가
    // 적다는 이유로 UN 카드에 합쳐뒀었음
    { id: 'b040-un-plug', name: '플러그', productCount: 39, subIds: ['b04070'], stripPrefixes: ['UN나사-2급-플러그/', 'UN-2급-플러그/'], groupLabel: '유니파이-ANSI', columnGroup: '유니파이', splitLabel: { family: 'UN', part: '플러그' } },
    { id: 'b040-un-ring', name: '링', productCount: 28, subIds: ['b04080'], stripPrefixes: ['UN나사-2급-링/', 'UN-2급-링/'], groupLabel: '유니파이-ANSI', columnGroup: '유니파이', splitLabel: { family: 'UN', part: '링' } },
    { id: 'b040-uns-plug', name: '플러그', productCount: 5, subIds: ['b04090'], stripPrefixes: ['UNS나사-2급-플러그/', 'UNS-2급-플러그/'], groupLabel: '유니파이-ANSI', columnGroup: '유니파이', splitLabel: { family: 'UNS', part: '플러그' } },
    { id: 'b040-uns-ring', name: '링', productCount: 2, subIds: ['b040a0'], stripPrefixes: ['UNS나사-2급-링/', 'UNS-2급-링/'], groupLabel: '유니파이-ANSI', columnGroup: '유니파이', splitLabel: { family: 'UNS', part: '링' } },
  ],
  // 유니파이-MIL(b050)도 ANSI(b040)와 같은 원리로 UNJC·UNJF·UNJEF·UNJ 네 가지 피치 체계를
  // 플러그/링으로 쪼갬(public/data/categories/b050.json의 subCategories 8개 그대로) — 지금은
  // 전부 상품 0개라 productCount도 전부 0으로 둠(실제 상품이 들어오면 b040처럼 세어서 채울 것).
  // "유니파이-MIL에 UNJC/UNJF/UNJEF가 왜 없냐"는 피드백(2026-12-24)으로 추가
  b050: [
    { id: 'b050-unjc-plug', name: '플러그', productCount: 0, subIds: ['b05010'], stripPrefixes: ['UNJC나사-1급-플러그/'], groupLabel: '유니파이-MIL', columnGroup: '유니파이', splitLabel: { family: 'UNJC', part: '플러그' } },
    { id: 'b050-unjc-ring', name: '링', productCount: 0, subIds: ['b05020'], stripPrefixes: ['UNJC나사-1급-링/'], groupLabel: '유니파이-MIL', columnGroup: '유니파이', splitLabel: { family: 'UNJC', part: '링' } },
    { id: 'b050-unjf-plug', name: '플러그', productCount: 0, subIds: ['b05030'], stripPrefixes: ['UNJF나사-1급-플러그/'], groupLabel: '유니파이-MIL', columnGroup: '유니파이', splitLabel: { family: 'UNJF', part: '플러그' } },
    { id: 'b050-unjf-ring', name: '링', productCount: 0, subIds: ['b05040'], stripPrefixes: ['UNJF나사-1급-링/'], groupLabel: '유니파이-MIL', columnGroup: '유니파이', splitLabel: { family: 'UNJF', part: '링' } },
    { id: 'b050-unjef-plug', name: '플러그', productCount: 0, subIds: ['b05050'], stripPrefixes: ['UNJEF나사-1급-플러그/'], groupLabel: '유니파이-MIL', columnGroup: '유니파이', splitLabel: { family: 'UNJEF', part: '플러그' } },
    { id: 'b050-unjef-ring', name: '링', productCount: 0, subIds: ['b05060'], stripPrefixes: ['UNJEF나사-1급-링/'], groupLabel: '유니파이-MIL', columnGroup: '유니파이', splitLabel: { family: 'UNJEF', part: '링' } },
    { id: 'b050-unj-plug', name: '플러그', productCount: 0, subIds: ['b05070'], stripPrefixes: ['UNJ나사-1급-플러그/'], groupLabel: '유니파이-MIL', columnGroup: '유니파이', splitLabel: { family: 'UNJ', part: '플러그' } },
    { id: 'b050-unj-ring', name: '링', productCount: 0, subIds: ['b05080'], stripPrefixes: ['UNJ나사-1급-링/'], groupLabel: '유니파이-MIL', columnGroup: '유니파이', splitLabel: { family: 'UNJ', part: '링' } },
  ],
  b020: [
    { id: 'b020-pt-plug', name: '플러그', productCount: 11, subIds: ['b02010'], stripPrefixes: ['PT 관용 데이퍼-플러그/'], groupLabel: '관용 데이퍼', splitLabel: { family: 'PT', part: '플러그' } },
    { id: 'b020-pt-ring', name: '링', productCount: 11, subIds: ['b02020'], stripPrefixes: ['PT 관용 데이퍼-링/'], groupLabel: '관용 데이퍼', splitLabel: { family: 'PT', part: '링' } },
    { id: 'b020-npt-plug', name: '플러그', productCount: 11, subIds: ['b02030'], stripPrefixes: ['NPT 관용 데이퍼-플러그/'], groupLabel: '관용 데이퍼', splitLabel: { family: 'NPT', part: '플러그' } },
    { id: 'b020-npt-ring', name: '링', productCount: 11, subIds: ['b02040'], stripPrefixes: ['NPT 관용 데이퍼-링/'], groupLabel: '관용 데이퍼', splitLabel: { family: 'NPT', part: '링' } },
    // 실제 상품 데이터에 '테이퍼'로 잘못 적힌 것(b02060)도 같이 떼어 냄
    { id: 'b020-nptf-plug', name: '플러그', productCount: 3, subIds: ['b02050'], stripPrefixes: ['NPTF 관용 데이퍼-플러그/', 'NPTF 관용 테이퍼-플러그/'], groupLabel: '관용 데이퍼', splitLabel: { family: 'NPTF', part: '플러그' } },
    { id: 'b020-nptf-ring', name: '링', productCount: 0, subIds: ['b02060'], stripPrefixes: ['NPTF 관용 데이퍼-링/', 'NPTF 관용 테이퍼-링/'], groupLabel: '관용 데이퍼', splitLabel: { family: 'NPTF', part: '링' } },
    // 플러그는 'Rc', 링은 'R'로 이름이 갈려 있어 접두사만 각각 떼고 칸 이름은 'RC/RP'로 통일
    // ('R/Rc'였는데 'RC/RP'로 바꿔 달라는 피드백 — 2026-12-24)
    { id: 'b020-r-plug', name: '플러그', productCount: 3, subIds: ['b02070'], stripPrefixes: ['Rc 관용 데이퍼-플러그/'], groupLabel: '관용 데이퍼', splitLabel: { family: 'RC/RP', part: '플러그' } },
    { id: 'b020-r-ring', name: '링', productCount: 0, subIds: ['b02080'], stripPrefixes: ['R 관용 데이퍼-링/'], groupLabel: '관용 데이퍼', splitLabel: { family: 'RC/RP', part: '링' } },
  ],
  b030: [
    { id: 'b030-pf-plug', name: '플러그', productCount: 13, subIds: ['b03010'], stripPrefixes: ['PF 관용 평행-플러그/'], groupLabel: '관용 평행', splitLabel: { family: 'PF', part: '플러그' } },
    { id: 'b030-pf-ring', name: '링', productCount: 12, subIds: ['b03020'], stripPrefixes: ['PF 관용 평행-링/'], groupLabel: '관용 평행', splitLabel: { family: 'PF', part: '링' } },
    { id: 'b030-g-plug', name: '플러그', productCount: 8, subIds: ['b03030'], stripPrefixes: ['G 관용 평행-플러그/'], groupLabel: '관용 평행', splitLabel: { family: 'G', part: '플러그' } },
    { id: 'b030-g-ring', name: '링', productCount: 0, subIds: ['b03040'], stripPrefixes: ['G 관용 평행-링/'], groupLabel: '관용 평행', splitLabel: { family: 'G', part: '링' } },
    { id: 'b030-ps-plug', name: '플러그', productCount: 2, subIds: ['b03050'], stripPrefixes: ['PS 관용 평행-플러그/'], groupLabel: '관용 평행', splitLabel: { family: 'PS', part: '플러그' } },
    { id: 'b030-ps-ring', name: '링', productCount: 0, subIds: ['b03060'], stripPrefixes: ['PS 관용 평행-링/'], groupLabel: '관용 평행', splitLabel: { family: 'PS', part: '링' } },
    // NPSM·NPSF는 링 쪽 상품 자체가 없어 플러그 카드만 두되, 다른 카드들과 모양 통일을 위해
    // 'NPSM | 플러그'처럼 분할 카드 모양은 그대로 씀(링 자리는 비워둠) — 2026-12-24 피드백
    { id: 'b030-npsm', name: '플러그', productCount: 1, subIds: ['b03070'], stripPrefixes: ['NPSM 관용 평행-플러그/'], groupLabel: '관용 평행', splitLabel: { family: 'NPSM', part: '플러그' } },
    { id: 'b030-npsf', name: '플러그', productCount: 1, subIds: ['b03080'], stripPrefixes: ['NPSF 관용 평행-플러그/'], groupLabel: '관용 평행', splitLabel: { family: 'NPSF', part: '플러그' } },
  ],
  // 핀/링/한계 게이지(c0) 2차 분류 재구성(2026-12-24 피드백, 참고 이미지 'SK 핀링한계게이지 2차카테고리.png'):
  // 마스터 링 게이지(c010) 하나를 재질로 2칸(스틸 링/기타 링 게이지)으로 나눔. '링 게이지 세트'는
  // 실제로 세트형 링 게이지 상품이 없어서(재고 0) 빼기로 함 — 2026-12-24 피드백
  c010: [
    { id: 'c010-steel', name: '스틸 링', productCount: 907, subIds: ['c01010', 'c01020', 'c01030'], groupLabel: '링 게이지' },
    { id: 'c010-etc', name: '기타 링 게이지', productCount: 194, subIds: ['c01040', 'c01050'], groupLabel: '링 게이지' },
  ],
  // 핀게이지 세트(c020)·단품(c030)·특수 세트/단품(c040) 세 분류를 합친 뒤 재질·용도 기준 6칸으로 재분할.
  // subIds는 세 분류 각각의 실제 3차 분류 번호(c02xx/c03xx/c04xx)를 그대로 가져다 씀(LEVEL2_MERGE_INTO로
  // 먼저 합친 뒤 분할하므로 서로 다른 분류의 subId를 한 칸에 섞어도 됨). 초경·세라믹은 세트·단품 가리지 않고
  // 재질별 칸으로, 나머지(표준·정밀·저스트공차·모듈 등 스틸 계열)는 세트 형태면 '핀 게이지 세트', 단품이면
  // '스틸 핀'. 핀 바이스는 '관련 액세서리'로 따로 뺌. 스틸 핀 안에 일반 지름 시리즈와 전혀 다른 특수 공구
  // (나사핀게이지·마모라인·센터홀·마스터교정핀)까지 섞여 3차 분류가 11개로 너무 많다는 피드백(2026-12-24)으로
  // 이 4종류만 '특수 핀'으로 따로 떼어 스틸 핀은 7개로 줄임
  c020: [
    {
      id: 'c020-steel',
      name: '스틸 핀',
      productCount: 3150,
      subIds: ['c03010', 'c03020', 'c03050', 'c03070', 'c03080', 'c03090', 'c030a0'],
      groupLabel: '핀 게이지',
    },
    { id: 'c020-tungsten', name: '초경 핀', productCount: 488, subIds: ['c03040', 'c02070', 'c04020'], groupLabel: '핀 게이지' },
    { id: 'c020-ceramic', name: '세라믹 핀', productCount: 488, subIds: ['c03030', 'c02080', 'c04010'], groupLabel: '핀 게이지' },
    {
      id: 'c020-set',
      name: '핀 게이지 세트',
      productCount: 288,
      subIds: ['c02010', 'c02020', 'c02030', 'c02040', 'c02050', 'c02060', 'c02090', 'c020a0', 'c04030', 'c04040', 'c04050', 'c04060'],
      groupLabel: '핀 게이지',
    },
    {
      id: 'c020-special',
      name: '특수 핀',
      productCount: 1011,
      subIds: ['c04070', 'c04080', 'c04090', 'c040a0'],
      groupLabel: '핀 게이지',
    },
    { id: 'c020-accessory', name: '관련 액세서리', productCount: 80, subIds: ['c03060'], groupLabel: '핀 게이지' },
  ],
  // 한계 게이지(c050)를 플러그형/링형/기타(볼갭 게이지·나사+핀 한계게이지)로 나눔. 전부 H7 공차뿐이라
  // '공차 등급별' 칸은 만들지 않음(2026-12-24 참고 이미지 기준, 플러그/링/기타 3칸으로 단순화)
  c050: [
    {
      id: 'c050-plug',
      name: '한계 플러그',
      productCount: 184,
      subIds: ['c05010', 'c05020', 'c05030', 'c05040', 'c05050', 'c05060', 'c05070'],
      groupLabel: '한계 게이지',
    },
    { id: 'c050-ring', name: '한계 링', productCount: 37, subIds: ['c050a0'], groupLabel: '한계 게이지' },
    { id: 'c050-etc', name: '기타 한계 게이지', productCount: 112, subIds: ['c05080', 'c05090'], groupLabel: '한계 게이지' },
  ],
  // 내측/보어 측정(60) 재구성(2026-12-28, '내측보어 사장님.png' 참고). 실제 상품 데이터의 subCategories
  // 이름(606010~609030 등)이 이미 사장님 시안의 줄 구분(TiN코팅팁/헤드일체 세트/헤드분리 세트 등)과
  // 정확히 일치해서, subId 추측 없이 그대로 가져다 씀
  // fullRow: true는 레퍼런스처럼 사진이 있는 세부 분류는 한 줄에 하나씩만 보여 달라는 피드백(2026-12-28).
  // seriesLabel(468·568만 있음)·featureLabel(368·145/345만 있음)은 레퍼런스 칸 안 글자(디지매틱/TiN팁,IP65
  // 등)를 그대로 옮긴 것 — 사장님 레퍼런스 그대로 보여 달라는 피드백(2026-12-28)으로 추가
  // 177(마스터링·셋팅 링, 60d0)은 사장님 레퍼런스에서 468·568 각 칸의 4번째 줄(영점교정용 액세서리)이라,
  // LEVEL2_MERGE_INTO로 60d0을 6060·6090 둘 다에 합친 뒤 각 칸 쪽 subId만 따로 떼서 4번째 항목으로 넣음
  // — 2026-12-28 피드백("177-셋팅링, 마스터링-(+)공차 칸이 안 보이네")으로 되살림
  '6060': [
    { id: '6060-tip', name: 'TiN팁, IP65', productCount: 21, subIds: ['606010'], groupLabel: '홀 테스터(468)-3점식', fullRow: true, seriesLabel: '디지매틱' },
    { id: '6060-headset', name: '헤드일체형', productCount: 5, subIds: ['606020'], groupLabel: '홀 테스터(468)-3점식', fullRow: true, seriesLabel: '디지매틱세트' },
    { id: '6060-headsep', name: '헤드분리형', productCount: 5, subIds: ['606030'], groupLabel: '홀 테스터(468)-3점식', fullRow: true, seriesLabel: '디지매틱-세트' },
    { id: '6060-setting', name: '스틸-영점교정', productCount: 64, subIds: ['60d020', '60d030'], groupLabel: '홀 테스터(468)-3점식', fullRow: true, seriesLabel: '177-셋팅링' },
  ],
  '6090': [
    { id: '6090-tip', name: 'TiN팁,스냅식', productCount: 15, subIds: ['609010'], groupLabel: '보어매틱(568)-3점식', fullRow: true, seriesLabel: '보어매틱' },
    { id: '6090-headset', name: '헤드일체형', productCount: 6, subIds: ['609020'], groupLabel: '보어매틱(568)-3점식', fullRow: true, seriesLabel: '보어매틱세트' },
    { id: '6090-headsep', name: '헤드분리형', productCount: 8, subIds: ['609030'], groupLabel: '보어매틱(568)-3점식', fullRow: true, seriesLabel: '보어매틱세트' },
    { id: '6090-mastering', name: '스틸-영점교정', productCount: 34, subIds: ['60d010'], groupLabel: '보어매틱(568)-3점식', fullRow: true, seriesLabel: '마스터링-(+)공차' },
  ],
  // 표준형(607020)·표준세트(607030)·경제표준(607010+608010, 2점식·3점식 공구강팁 통합)·경제표준세트
  // (608020) 4칸. 경제형(6080)을 표준형(6070)에 합친 뒤 재분할(LEVEL2_MERGE_INTO 참고)
  '6070': [
    { id: '6070-std', name: '표준', productCount: 21, subIds: ['607020'], groupLabel: '홀 테스터(368)-2,3점식', fullRow: true, featureLabel: 'TiN팁' },
    { id: '6070-std-set', name: '표준세트', productCount: 5, subIds: ['607030'], groupLabel: '홀 테스터(368)-2,3점식', fullRow: true, featureLabel: '헤드일체형' },
    { id: '6070-eco', name: '경제표준', productCount: 23, subIds: ['607010', '608010'], groupLabel: '홀 테스터(368)-2,3점식', fullRow: true, featureLabel: '공구강팁' },
    { id: '6070-eco-set', name: '경제표준세트', productCount: 6, subIds: ['608020'], groupLabel: '홀 테스터(368)-2,3점식', fullRow: true, featureLabel: '공구강팁' },
  ],
  // 145(표준형)·345(디지매틱형) 둘뿐이라 쪼개는 건 아니고 순서만 사장님 시안대로(145 먼저) 바꾸고 이름 앞에
  // 코드 번호를 붙임
  '60a0': [
    { id: '60a0-145', name: '145-표준', productCount: 20, subIds: ['60a020'], groupLabel: '내측 마이크로(145/345)', fullRow: true, featureLabel: '캘리퍼식' },
    { id: '60a0-345', name: '345-디지매틱', productCount: 2, subIds: ['60a010'], groupLabel: '내측 마이크로(145/345)', fullRow: true, featureLabel: '캘리퍼식' },
  ],
  // 보어 게이지(511, 다이얼식): 사장님 레퍼런스엔 없던 칸이라(레퍼런스는 468·568·368·145/345 네 칸까지만),
  // 사장님 확인 전까지는 칸(소제목)만 두고 안쪽 세부 분류(표준형·블라인드형·숏레그형·마이크로헤드형)는
  // 보여주지 않음 — 2026-12-28 피드백. 실제 분류 정의는 다시 쓰기 쉽게 주석으로만 남겨둠:
  // 표준형(6010, 29개)·블라인드형(6020, 9개)·숏레그형(6030, 12개)·마이크로헤드형(6040, 18개)
  '6010': [{ id: '6010-placeholder', groupLabel: '보어 게이지(511)', isPlaceholder: true }],
}

// 2차 분류 페이지 안의 3차 분류(세부 분류) 카드도 소제목으로 묶어 보여줄 때 씀(CategoryListPage의
// SubCategoryArea가 씀). 나사게이지(b0) M(b010-m) 3차 분류가 지름 범위·급수가 뒤섞여 있었는데,
// 플러그(암나사 검사용)·링(수나사 검사용)이 급수보다 먼저 구분돼야 한다는 피드백(2026-12-24)으로
// 플러그/링을 소제목으로 묶음. 1급·3급(b01070·b01080)은 원래 사이트에도 플러그/링이 안 나뉘어
// 하나로 등록돼 있어 '급수별'로 따로 묶음
export const LEVEL3_SUBCATEGORY_GROUPS = {
  'b010-m': {
    b01010: '플러그',
    b01020: '플러그',
    b01030: '링',
    b01040: '링',
    b01070: '급수별',
    b01080: '급수별',
  },
}

// 2차 분류 표시 순서를 기존 쇼핑몰 순서(categoryTree.json 순서) 대신 바꿀 때 씀. 핀/링/한계 게이지(c0)는
// 참고 이미지 순서대로 핀 게이지 → 링 게이지 → 한계 게이지로 보여 달라는 피드백(2026-12-24)으로 적용
// (원래 categoryTree.json 순서는 c010 링·c020 핀세트·c030 핀단품·c040 핀특수·c050 한계).
// 나사/한계 게이지(b0)는 헬리코일(b070)을 유니파이 쪽(원래 순서상 b050 바로 다음)이 아니라 미터(b010)
// 바로 다음으로 옮겨 달라는 피드백(2026-12-24)으로 적용 — 원래 순서(b010·b020·b030·b040·b050·b060·
// b070·b080·b090·b0a0)에서 b070만 앞으로 뺌. 할당 안 된 id가 하나라도 있으면 sort가 전부 앞으로
// 몰아버리므로(indexOf -1) 단종된 것까지 전부 적어야 함
const LEVEL2_ORDER_OVERRIDE = {
  c0: ['c020', 'c010', 'c050'],
  b0: ['b010', 'b070', 'b020', 'b030', 'b040', 'b050', 'b060', 'b080', 'b090', 'b0a0'],
  // 내측/보어 측정(60): 468·568·368·145/345·511·177 순으로 앞에 몰고, 나머지(연장 마이크로미터·싱글로드형·
  // 핀홀형·악세서리류)는 원래 순서 그대로 뒤에 둠. 합쳐지는 분류(6080·6020·6030·6040)도 목록엔 안 보이지만
  // 순서 배열엔 꼭 넣어야 함(안 그러면 나머지가 전부 맨 앞으로 밀림 — LEVEL2_ORDER_OVERRIDE 주석 참고)
  '60': [
    '6060', '6090', '6070', '6080', '60a0', '6010', '6020', '6030', '6040', '60d0',
    '6050', '60b0', '60c0', '60e0', '60f0', '60g0', '60h0', '60i0',
  ],
}

// 쪼개지지 않은 '진짜' 2차 분류인데도 2차 목록에서 다른 분류와 묶어 소제목을 보여주고 싶을 때 씀
// (LEVEL2_SPLIT_INTO의 groupLabel과 같은 역할이지만, 이쪽은 분류를 안 쪼개고 그대로 둔 채로 묶기만 함)
// 헬리코일(b070)은 미터 밑 새 테마('헬리코일')로 옮기고, 원래 헬리코일이 쓰던 '특수' 테마 자리는
// 건드리지 않고 비워 둠 — 나중에 다른 나사를 그 자리(맨 오른쪽 칸)에 넣을 계획이라는 피드백(2026-12-24).
// '특수'를 쓰는 id가 지금은 없어서 그 칸은 당장 안 보이고, 새 나사를 b0에 추가할 때 그 id: '특수'를
// 여기 추가하면 다시 나타남.
// 한계 게이지(b0a0)는 삭제돼서(LEVEL2_DISCONTINUED) 소제목에도 '한계 게이지' 글자를 뺌 — 2026-12-24 피드백
const LEVEL2_EXTRA_GROUP_LABEL = { b070: '헬리코일' }

// 그리드형(표) 배치(Level2GroupColumns)에서 "같은 칸(열)에 넣을 그룹"을 묶는 값. groupLabel이 달라
// 소제목은 따로 두면서도 한 칸 안에 위아래로 쌓고 싶을 때 씀(LEVEL2_SPLIT_INTO 안의 columnGroup과
// 같은 역할이지만, 이쪽은 쪼개지지 않은 '진짜' 2차 분류용) — 값을 안 주면 groupLabel을 칸 기준으로
// 그대로 씀(기존 동작 그대로). 헬리코일(b070, 소제목 '헬리코일')을 세부 카테고리 칸에서 빼고 미터(b010,
// 소제목 '미터') 칸 밑에 쌓아 달라는 피드백(2026-12-24)으로 '미터' 지정 — LEVEL2_ORDER_OVERRIDE.b0로
// b070을 b010 바로 다음 순서로 옮겨둬야 실제로 같은 칸에 붙음(순서가 안 붙어 있으면 새 칸이 됨)
const LEVEL2_EXTRA_COLUMN_GROUP = { b070: '미터' }

// 헬리코일(b070)은 안 쪼개진 '진짜' 2차 분류지만, 다른 플러그/링 카드와 모양을 맞추려고(링이 없어
// 플러그만) SplitLabelCard 모양으로 보여줌 — 2026-12-24 피드백
// 헬리코일은 혼자뿐이라 바로 위 소제목이 이미 '헬리코일'이라 카드 안에 또 쓰면 중복이라는 피드백
// (2026-12-24)으로, family는 드롭다운(level2ItemLabel) 표시용으로 남겨두고 hideFamily로 2차 목록
// 카드에서만 그 글자를 뺌
const LEVEL2_SPLIT_LABEL = { b070: { family: '헬리코일', part: '플러그', hideFamily: true } }

// 헬리코일(b070)은 실제로는 링 없이 플러그만 있지만(실제 사이트도 동일), 다른 분류처럼 '플러그/링'
// 한 줄에 나란히 보이게 해 달라는 피드백(2026-12-24)으로 짝 자리를 붙임. 처음엔 '준비 중' 점선 박스로
// 채웠다가, 그냥 빈 칸으로 두는 게 낫다는 피드백(2026-12-24)으로 isBlank(완전히 빈 칸)로 바꿈
const LEVEL2_PLACEHOLDER_PAIR = { b070: { id: 'b070-ring-placeholder', part: '링' } }

// 1차 분류의 하위 트리 순서와 무관하게, 2차 목록 맨 끝에 그대로 덧붙이고 싶은 '진짜' 항목(실제 상품
// 데이터가 있는, 다른 분류 파일 안의 일부). 나사게이지(b0)의 '특수'는 미터(b010)의 1급·3급(b01070·
// b01080)과 GO/NO측 나사게이지(b060)의 GO·NO를 원래 트리 위치(미터 바로 뒤, 유니파이 뒤쪽) 대신
// 맨 오른쪽 '특수' 칸 하나로 모아 달라는 피드백(2026-12-24)으로 추가. LEVEL2_SPLIT_INTO처럼 원래
// 분류 전체를 대신하는 게 아니라, 다른 분류(b010·b060) 안의 일부를 가져와 끝에 덧붙이는 경우라 별도로
// 둠. GO/NO측 나사게이지(b060) 자체는 상품이 없어 LEVEL2_DISCONTINUED에 그대로 남아 있지만, 상품
// 데이터 파일(b060.json)은 그대로 있어서 거기서 GO/NO만 잘라 씀. 지금은 전부 상품 0개
// (실제 사이트에도 등록 상품 없음 — 1급·3급은 M·M(ISO) 카드에서 빠진 것과 같은 이유)
const LEVEL2_TAIL_GROUPS = {
  b0: [
    { id: 'b0-grade1', sourceId: 'b010', name: '1급', productCount: 0, subIds: ['b01070'], stripPrefixes: ['M나사-1급-'], groupLabel: '특수' },
    { id: 'b0-grade3', sourceId: 'b010', name: '3급', productCount: 0, subIds: ['b01080'], stripPrefixes: ['M나사-3급-'], groupLabel: '특수' },
    {
      id: 'b0-go',
      sourceId: 'b060',
      name: 'GO',
      productCount: 0,
      subIds: ['b06010', 'b06030', 'b06040', 'b06050'],
      stripPrefixes: ['GO-'],
      groupLabel: '특수',
    },
    { id: 'b0-no', sourceId: 'b060', name: 'NO', productCount: 0, subIds: ['b06020'], stripPrefixes: ['NO-'], groupLabel: '특수' },
  ],
}

// LEVEL2_SPLIT_INTO를 조회하기 쉽게 뒤집음: 쪼개져 나온 가상 분류 번호 → { sourceId: 원래 분류 번호, ...그 칸 정보 }
export const LEVEL2_SPLIT_FROM = {
  ...Object.entries(LEVEL2_SPLIT_INTO).reduce((acc, [sourceId, items]) => {
    items.forEach((item) => {
      acc[item.id] = { sourceId, ...item }
    })
    return acc
  }, {}),
  // LEVEL2_TAIL_GROUPS 항목은 자기 sourceId를 이미 들고 있어서 그대로 등록
  ...Object.values(LEVEL2_TAIL_GROUPS)
    .flat()
    .reduce((acc, item) => {
      acc[item.id] = item
      return acc
    }, {}),
}

// 1차 분류 번호 → 그 아래 2차 분류 목록 [{ id, name, image, productCount }] (합쳐지는 분류는 빠지고, 합쳐질
// 곳의 상품 수에 더해짐. 쪼개지는 분류는 빠지고, 그 자리에 LEVEL2_SPLIT_INTO의 가상 분류들이 대신 들어감)
export const getLevel2Categories = (sourceId) => {
  const children = CATEGORY_TREE.find((level1) => level1.id === sourceId)?.children ?? []
  const order = LEVEL2_ORDER_OVERRIDE[sourceId]
  const orderedChildren = order ? [...children].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)) : children
  const items = orderedChildren
    .filter((child) => !LEVEL2_MERGE_INTO[child.id] && !LEVEL2_DISCONTINUED.has(child.id))
    .flatMap((child) => {
      if (LEVEL2_SPLIT_INTO[child.id]) {
        return LEVEL2_SPLIT_INTO[child.id].map((item) => ({
          id: item.id,
          name: item.name,
          image: null,
          productCount: item.productCount,
          groupLabel: item.groupLabel,
          columnGroup: item.columnGroup,
          splitLabel: item.splitLabel,
          isPlaceholder: item.isPlaceholder,
          fullRow: item.fullRow,
          seriesLabel: item.seriesLabel,
          featureLabel: item.featureLabel,
        }))
      }
      const mergedProductCount = (LEVEL2_MERGE_SOURCES[child.id] ?? []).reduce(
        (sum, mergedId) => sum + (children.find((item) => item.id === mergedId)?.productCount ?? 0),
        child.productCount,
      )
      const merged = {
        ...child,
        name: LEVEL2_RENAME[child.id] ?? child.name,
        productCount: mergedProductCount,
        groupLabel: LEVEL2_EXTRA_GROUP_LABEL[child.id],
        columnGroup: LEVEL2_EXTRA_COLUMN_GROUP[child.id],
        splitLabel: LEVEL2_SPLIT_LABEL[child.id],
      }
      const pair = LEVEL2_PLACEHOLDER_PAIR[child.id]
      const placeholder = pair && {
        id: pair.id,
        name: '',
        image: null,
        productCount: 0,
        groupLabel: merged.groupLabel,
        columnGroup: merged.columnGroup,
        splitLabel: { family: merged.splitLabel?.family, part: pair.part, hideFamily: true },
        isPlaceholder: true,
        isBlank: true,
      }
      if (BLANK_IMAGE_IDS.has(merged.id)) return placeholder ? [{ ...merged, image: null }, placeholder] : [{ ...merged, image: null }]
      const localImage = getLevel2Image(merged.id)
      const resolved = localImage ? { ...merged, image: localImage } : merged
      return placeholder ? [resolved, placeholder] : [resolved]
    })
  const tailItems = (LEVEL2_TAIL_GROUPS[sourceId] ?? []).map((tail) => ({
    id: tail.id,
    name: tail.name,
    image: null,
    productCount: tail.productCount,
    groupLabel: tail.groupLabel,
    columnGroup: tail.columnGroup,
    splitLabel: tail.splitLabel,
  }))
  return [...items, ...tailItems]
}

// 2차 분류 번호 → { level1: 메가메뉴 1차 분류, level2: 2차 분류 }
export const findLevel2 = (level2Id) => {
  for (const level1 of MEGA_MENU_CATEGORIES) {
    const level2 = getLevel2Categories(level1.sourceId).find((child) => child.id === level2Id)
    if (level2) return { level1, level2 }
  }
  return null
}
