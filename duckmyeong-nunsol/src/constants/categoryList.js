// 3차 카테고리(상품 목록) 페이지 데이터. 주소: #/category/{id}
// 레퍼런스: 이미지/래퍼런스_3차 카테고리2.png
//
// image: null 이면 회색 이미지 자리로 표시됨 → 이미지를 받으면 import 해서 넣으면 됨
//   (대표 이미지, 세부 분류 버튼은 이 방식 / 상품 카드 사진은 아래 LIST_IMAGES 참고)
//
// filters: 왼쪽 '제품검색' 필터. options의 value가 상품의 같은 key 값과 맞으면 그 조건에 해당하는 상품
//   예) 제조사 필터(key: 'brand')의 value 'mitutoyo' → 상품의 brand: 'mitutoyo'
//   logo: 제조사 로고(BRANDS의 id). 없으면 이름 글자로 표시
//
// count(필터 옆 숫자)는 상품 목록에서 자동으로 셈

// 세부 분류 사진: 기존 쇼핑몰 분류 이미지에서 글자·로고·테두리를 잘라내고 제품만 남김
// (원본은 이미지/상품사진_원본/카테고리 에 보관. 기존 분류 대표 이미지는 assets/category/list/4010.jpg)
import subEconomy from '../assets/category/list/401010.jpg'
import subWaterproof from '../assets/category/list/401020.jpg'
import subHighAccuracy from '../assets/category/list/401030.jpg'
import subWaterproofOutput from '../assets/category/list/401040.jpg'

// 상품 사진: assets/product/list/{제품코드}.jpg 를 자동으로 불러옴 (기존 쇼핑몰 썸네일)
// 사진을 바꾸려면 같은 이름으로 파일만 덮어쓰면 됨. 파일이 없으면 회색 이미지 자리로 표시
const LIST_IMAGES = import.meta.glob('../assets/product/list/*.jpg', { eager: true, import: 'default' })
const findListImage = (code) => LIST_IMAGES[`../assets/product/list/${code}.jpg`] ?? null

// 규격(예: '25-50mm')의 최대값으로 측정범위 필터 묶음을 정함
const getRangeGroup = (size) => {
  const max = Number(size.split('-')[1].replace('mm', ''))
  if (max <= 150) return '0-150'
  if (max <= 300) return '150-300'
  return '300+'
}

// 상품명으로 3차 분류(세부 분류 버튼) 번호를 정함 (기존 쇼핑몰 분류와 같음)
const getSubId = (name) => {
  if (name.includes('경제형')) return '401010'
  if (name.includes('방수 출력')) return '401040'
  if (name.includes('방수형')) return '401020'
  if (name.includes('고정도')) return '401030'
  return null
}

// 표 한 줄 → 상품 데이터
// [제품코드, 상품명, 규격, 분해능, 정도, 가격, 배지들]
const toProduct = ([code, name, size, resolution, accuracy, price, badges = []]) => ({
  id: `list-${code}`,
  code,
  name,
  badges,
  specs: [
    { label: '측정범위', value: size },
    { label: '분해능', value: resolution },
  ],
  // 상세 페이지 정보 표에 쓰는 전체 사양 (자동 수집 데이터와 같은 항목 이름)
  allSpecs: [
    { label: '규격', value: size },
    { label: '분해능/급수', value: resolution },
    { label: '정도', value: accuracy },
  ],
  accuracy,
  price,
  stock: badges.includes('재고문의') ? '재고문의' : '재고보유',
  detailPath: `/category/4010/list-${code}`, // 카드를 누르면 상세 페이지로
  image: findListImage(code),
  brand: 'mitutoyo',
  range: getRangeGroup(size),
  resolution: resolution.startsWith('0.0001') ? '0.0001' : '0.001',
  waterproof: resolution.includes('IP65') || name.includes('고정도') ? 'yes' : 'no',
  output: resolution.includes('SPC') ? 'yes' : 'no',
  subId: getSubId(name),
})

// 기존 쇼핑몰 '디지매틱-표준외측' 목록 그대로 (https://mitutoyosquare.com/shop/list-4010, 2026-12-03 확인)
// 배지: BEST(기존 사이트의 히트) / NEW(새 제품) / 재고문의 (기존 사이트 태그 그대로)
const DIGIMATIC_OUTSIDE_PRODUCTS = [
  ['293-100-20', '디지매틱 외측 마이크로-고정도, 0.1μm', '0-25mm', '0.0001/0.0005', '±0.5μm', 1606800, ['BEST']],
  ['293-821-30', '디지매틱 외측 마이크로-경제형', '0-25mm', '0.001', '±2μm', 158900],
  ['293-240-30', '디지매틱 외측 마이크로-방수형', '0-25mm', '0.001_IP65', '±1μm', 170200, ['NEW']],
  ['293-241-30', '디지매틱 외측 마이크로-방수형', '25-50mm', '0.001_IP65', '±1μm', 213100],
  ['293-242-30', '디지매틱 외측 마이크로-방수형', '50-75mm', '0.001_IP65', '±1μm', 254600],
  ['293-243-30', '디지매틱 외측 마이크로-방수형', '75-100mm', '0.001_IP65', '±2μm', 272000],
  ['293-230-30', '디지매틱 외측 마이크로-방수 출력', '0-25mm', '0.001_IP65,SPC', '±1μm', 219500],
  ['293-231-30', '디지매틱 외측 마이크로-방수 출력', '25-50mm', '0.001_IP65,SPC', '±1μm', 248200],
  ['293-232-30', '디지매틱 외측 마이크로-방수 출력', '50-75mm', '0.001_IP65,SPC', '±1μm', 299100],
  ['293-233-30', '디지매틱 외측 마이크로-방수 출력', '75-100mm', '0.001_IP65,SPC', '±2μm', 327700],
  ['293-250-30', '디지매틱 외측 마이크로-방수 출력', '100-125mm', '0.001_IP65,SPC', '±2μm', 439100],
  ['293-251-30', '디지매틱 외측 마이크로-방수 출력', '125-150mm', '0.001_IP65,SPC', '±2μm', 450200],
  ['293-252-30', '디지매틱 외측 마이크로-방수 출력', '150-175mm', '0.001_IP65,SPC', '±3μm', 459700],
  ['293-253-30', '디지매틱 외측 마이크로-방수 출력', '175-200mm', '0.001_IP65,SPC', '±3μm', 472500, ['재고문의']],
  ['293-254-30', '디지매틱 외측 마이크로-방수 출력', '200-225mm', '0.001_IP65,SPC', '±3μm', 486800],
  ['293-255-30', '디지매틱 외측 마이크로-방수 출력', '225-250mm', '0.001_IP65,SPC', '±4μm', 515400],
  ['293-256-30', '디지매틱 외측 마이크로-방수 출력', '250-275mm', '0.001_IP65,SPC', '±4μm', 523500, ['재고문의']],
  ['293-257-30', '디지매틱 외측 마이크로-방수 출력', '275-300mm', '0.001_IP65,SPC', '±4μm', 556800],
  ['293-582', '디지매틱 외측 마이크로-방수 출력', '300-325mm', '0.001_IP65,SPC', '±6μm', 887700, ['재고문의']],
  ['293-583', '디지매틱 외측 마이크로-방수 출력', '325-350mm', '0.001_IP65,SPC', '±6μm', 899000],
  ['293-584', '디지매틱 외측 마이크로-방수 출력', '350-375mm', '0.001_IP65,SPC', '±6μm', 909900, ['재고문의']],
  ['293-585', '디지매틱 외측 마이크로-방수 출력', '375-400mm', '0.001_IP65,SPC', '±7μm', 919600, ['재고문의']],
  ['293-586', '디지매틱 외측 마이크로-방수 출력', '400-425mm', '0.001_IP65,SPC', '±7μm', 935500, ['재고문의']],
  ['293-587', '디지매틱 외측 마이크로-방수 출력', '425-450mm', '0.001_IP65,SPC', '±7μm', 951400, ['재고문의']],
  ['293-588', '디지매틱 외측 마이크로-방수 출력', '450-475mm', '0.001_IP65,SPC', '±8μm', 968900, ['재고문의']],
  ['293-589', '디지매틱 외측 마이크로-방수 출력', '475-500mm', '0.001_IP65,SPC', '±8μm', 983200, ['재고문의']],
].map(toProduct)

// 직접 만든 상세 페이지(siteData의 PRODUCT_DETAILS)가 있는 상품은 그 페이지로 이동
DIGIMATIC_OUTSIDE_PRODUCTS[0].detailPath = '/product/293-100-20'

export const CATEGORY_LIST_PAGES = {
  // key = 기존 쇼핑몰 2차 분류 번호 (주소 #/category/4010). 직접 손본 페이지라 자동 수집 데이터(public/data/categories/4010.json) 대신 이걸 씀
  4010: {
    id: '4010',
    parentId: '40', // 1차 분류 번호 (외측 마이크로미터)
    categoryId: 'micrometer', // 대분류 (CATEGORIES의 id)
    title: '디지매틱-표준외측', // useCategoryPage.js에서 디자인 피드백으로 바뀐 이름('표준외측')으로 덮어씀
    paths: ['표준외측', '표준외측'], // 상단 분류 경로의 2·3단계
    // 기존 분류 대표 이미지(4010.jpg)는 작게 보여서 고정도(293-100-20) 상품 사진을 씀
    image: findListImage('293-100-20'),
    imageZoom: 1.15, // 사진 흰 여백이 넓어서 확대 (1 = 원래 크기). 제품이 가로 78% → 약 90%로 좌우 여백이 조금 남음
    // 기존 쇼핑몰 세부 분류 4개(list-401010 ~ 401040) + 레퍼런스의 '그 외 기타'(기존 사이트에 없어서 사진 없음)
    subCategories: [
      { id: '401010', name: '디지매틱 경제형', image: subEconomy },
      { id: '401020', name: '디지매틱 방수형', image: subWaterproof },
      { id: '401030', name: '디지매틱 고정도 0.1μm', image: subHighAccuracy },
      { id: '401040', name: '디지매틱 방수 출력형', image: subWaterproofOutput },
      { id: 'etc', name: '그 외 기타', image: null },
    ],
    filters: [
      {
        key: 'brand',
        label: '제조사',
        // 다른 제조사 상품이 생기면 추가: { value: 'shs-sk', label: 'SHS & SK', logo: 'shs' } 등
        options: [{ value: 'mitutoyo', label: 'Mitutoyo', logo: 'mitutoyo' }],
      },
      {
        key: 'range',
        label: '측정범위',
        options: [
          { value: '0-150', label: '0 - 150 mm' },
          { value: '150-300', label: '150 - 300 mm' },
          { value: '300+', label: '300 mm 이상' },
        ],
      },
      {
        key: 'resolution',
        label: '분해능',
        options: [
          { value: '0.001', label: '0.001 mm' },
          { value: '0.0001', label: '0.0001 mm' },
        ],
      },
      {
        key: 'waterproof',
        label: '방수기능',
        options: [
          { value: 'yes', label: '방수' },
          { value: 'no', label: '미방수' },
        ],
      },
      {
        key: 'output',
        label: '데이터 출력',
        options: [
          { value: 'yes', label: '출력 (SPC)' },
          { value: 'no', label: '미출력' },
        ],
      },
    ],
    products: DIGIMATIC_OUTSIDE_PRODUCTS,
  },
}

// 정렬 방법 (인기순 = 데이터에 적힌 순서)
export const SORT_OPTIONS = [
  { value: 'popular', label: '인기순' },
  { value: 'price-asc', label: '낮은 가격순' },
  { value: 'price-desc', label: '높은 가격순' },
  { value: 'name', label: '이름순' },
]

export const PAGE_SIZE_OPTIONS = [20, 40, 60]
