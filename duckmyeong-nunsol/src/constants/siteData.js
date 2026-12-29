import banner1 from '../assets/hero/banner1.jpg'
import banner2 from '../assets/hero/banner2.jpg'
import banner3 from '../assets/hero/banner3.jpg'
import banner4 from '../assets/hero/banner4.jpg'
import banner5 from '../assets/hero/banner5.jpg'

import optical from '../assets/category/optical.jpg'
import reference from '../assets/category/reference.jpg'
import bore from '../assets/category/bore.jpg'
import height from '../assets/category/height.jpg'
import micrometer from '../assets/category/micrometer.jpg'
import indicator from '../assets/category/indicator.jpg'
import equipment from '../assets/category/equipment.jpg'
import caliper from '../assets/category/caliper.jpg'

import logoMitutoyo from '../assets/brand/mitutoyo.png'
import logoDormer from '../assets/brand/dormer.png'
import logoShs from '../assets/brand/shs.png'
import logoSk from '../assets/brand/sk.png'
import logoKanetec from '../assets/brand/kanetec.png'
import logoTohnichi from '../assets/brand/tohnichi.png'

import productMicrometer from '../assets/product/product-micrometer.jpg'
import productHeight from '../assets/product/product-height.jpg'
import productProjector from '../assets/product/product-projector.jpg'
import productBore from '../assets/product/product-bore.jpg'
import productCmm from '../assets/product/product-cmm.jpg'
import productIndicator from '../assets/product/product-indicator.jpg'
import productTest from '../assets/product/product-test.jpg'
import productInterface from '../assets/product/product-interface.jpg'
import productCounter from '../assets/product/product-counter.jpg'
import detailMicrometer from '../assets/product/detail-293-100-20.jpg'
import { getCatalogImages } from './catalogImages'

// 첫 슬라이드는 제품 홍보(CRYSTA-Apex V), 공식 대리점 소개(banner1)는 마지막으로
// (2026-12-21: 배너1~5를 1920x480(4:1) 비율로 다시 받아 전부 교체. banner4/5는 내용이 서로 바뀌어 다시 받음)
export const HERO_SLIDES = [banner3, banner2, banner5, banner4, banner1]

// 슬라이드별 이미지 위치(위아래가 잘릴 때 어느 쪽을 더 자를지). 값이 클수록 위쪽을 더 많이 자름. 없으면 가운데
// 새 배너들은 4:1 비율로 제작되어 위아래가 거의 잘리지 않아 현재는 비워둠
export const HERO_OBJECT_POSITIONS = {}

// 메뉴 항목의 action 종류
// quote: 견적·상담 요청 창 열기(title이 요청 항목 이름) / route: 페이지 이동 / scroll: 해당 id 위치로 이동 / tel: 전화 연결 / soon: 준비 중 안내
// children이 있으면 마우스를 올리거나 눌렀을 때 하위 메뉴가 펼쳐짐
export const NAV_MENUS = [
  { id: 'quote', label: '온라인견적', action: { type: 'route', to: '/quote' } },
  { id: 'catalog', label: '카탈로그', action: { type: 'soon' } },
  {
    id: 'request',
    label: '의뢰/요청',
    children: [
      { id: 'request-quote', label: '견적 의뢰', action: { type: 'quote', title: '견적 의뢰' } },
      { id: 'request-service', label: 'AS/교육', action: { type: 'quote', title: 'AS/교육 요청' } },
      { id: 'request-calibration', label: '검교정', action: { type: 'quote', title: '검교정 의뢰' } },
      { id: 'request-sample', label: '샘플측정', action: { type: 'quote', title: '샘플측정 의뢰' } },
      { id: 'request-demo', label: '데모 신청', action: { type: 'quote', title: '제품 데모 신청' } },
    ],
  },
  {
    id: 'support',
    label: '고객센터',
    children: [
      { id: 'support-inquiry', label: '1:1 문의', action: { type: 'quote', title: '1:1 문의' } },
      { id: 'support-notice', label: '공지사항', action: { type: 'scroll', target: 'notices' } },
      { id: 'support-tel', label: '전화 상담 1644-9879', action: { type: 'tel' } },
    ],
  },
  { id: 'docs', label: '기술자료', action: { type: 'soon' } },
]

export const NAV_RIGHT_MENUS = [
  { id: 'personal-pay', label: '개인결제', action: { type: 'soon' } },
  { id: 'order-track', label: '주문/배송조회', action: { type: 'soon' } },
]

// 기존 덕명눈솔 쇼핑몰(mitutoyosquare.com) 메인의 카테고리 이미지 띠 8개: 이름과 순서를 그대로 따름 (2026-10-30 확인)
// listId = 기존 쇼핑몰의 분류 번호 (https://mitutoyosquare.com/shop/list-{listId}). 80번(정밀센서 측정)은 띠에 없어서 건너뜀
export const CATEGORIES = [
  { id: 'equipment', name: '측정장비', listId: '10', image: equipment },
  { id: 'optical', name: '광학측정', listId: '20', image: optical },
  { id: 'caliper', name: '캘리퍼스측정', listId: '30', image: caliper },
  // detailPath가 있으면 누를 때 상품 목록 대신 그 상세 페이지로 이동
  { id: 'micrometer', name: '외측마이크로미터', listId: '40', image: micrometer, detailPath: '/product/293-100-20' },
  { id: 'indicator', name: '인디게이터측정', listId: '50', image: indicator },
  { id: 'bore', name: '내측/내경 마이크로미터류', listId: '60', image: bore },
  { id: 'height', name: '높이/깊이측정', listId: '70', image: height },
  { id: 'reference', name: '기준/규범측정', listId: '90', image: reference },
]

// 카드에는 없지만 기존 쇼핑몰에 있는 분류: 인터페이스 유닛, EJ 카운터가 여기에 속함
// (카드 8개에는 넣지 않고, 상품 정보·검색에서 이름만 보여줌)
export const SENSOR_CATEGORY = { id: 'sensor', name: '정밀센서측정', listId: '80' }

export const getOriginalListUrl = (listId) => `https://mitutoyosquare.com/shop/list-${listId}`

export const PRODUCT_TABS = ['인기상품', '신상품', '특가상품']

// 기존 덕명눈솔 쇼핑몰(mitutoyosquare.com)에 실제로 올라와 있는 상품과 가격 (2026-10-30 확인)
// 인기상품 = 기존 PROMOTION(히트) / 신상품 = 기존 최신상품 / 특가상품 = 기존 추천상품 중 7% 할인 상품
// badges: 기존 사이트의 태그 그대로 (히트, 추천, NEW, 할인율 등)
// price가 null이면 "가격문의"로 표시, originalPrice가 있으면 정가에 취소선 표시
// image가 없으면 회색 플레이스홀더로 표시됨
export const PRODUCTS = {
  인기상품: [
    {
      id: 1,
      badges: ['히트'],
      brand: 'Mitutoyo',
      name: '디지매틱 외측 마이크로-고정도 ,0.1μm',
      price: 1767480,
      image: productMicrometer,
      category: 'micrometer',
    },
    {
      id: 2,
      badges: ['히트', '추천', 'NEW'],
      brand: 'Mitutoyo',
      name: '리니어 하이트-고성능 2차원측정-에어부상형',
      price: 11165660,
      image: productHeight,
      category: 'height',
    },
    {
      id: 3,
      badges: ['히트'],
      brand: 'Mitutoyo',
      name: '투영기 PH-3515F 정립상 윤곽형상용(QM/KA카운터 선택)',
      price: 18241080,
      image: productProjector,
      category: 'optical',
    },
    {
      id: 4,
      badges: ['히트'],
      brand: 'Mitutoyo',
      name: '보어 게이지-표준',
      price: 264220,
      image: productBore,
      category: 'bore',
    },
  ],
  신상품: [
    {
      id: 5,
      badges: ['NEW'],
      brand: 'Mitutoyo',
      name: '3차원 측정기 CRYSTA-APEX V9106',
      price: null,
      image: productCmm,
      category: 'equipment',
    },
    {
      id: 6,
      badges: ['NEW'],
      brand: 'Mitutoyo',
      name: '디지매틱 인디게이터=바그래프 다기능절환',
      price: 819060,
      image: productIndicator,
      category: 'indicator',
    },
    {
      id: 7,
      badges: ['NEW'],
      brand: 'Mitutoyo',
      name: '리니어 하이트-고성능 2차원측정-에어부상형',
      price: 11165660,
      image: productHeight,
      category: 'height',
    },
    {
      id: 8,
      badges: ['NEW'],
      brand: 'Mitutoyo',
      name: '다이얼 테스트=만능 360˚',
      price: 367400,
      image: productTest,
      category: 'indicator',
    },
  ],
  특가상품: [
    {
      id: 9,
      badges: ['추천', '할인', '재고문의'],
      brand: 'Mitutoyo',
      name: '인터페이스 유닛=CC-Link',
      price: 897050,
      originalPrice: 959400,
      discountRate: 7,
      image: productInterface,
      category: 'sensor',
    },
    {
      id: 10,
      badges: ['추천', '할인'],
      brand: 'Mitutoyo',
      name: 'EJ 카운터=EJ-102N',
      price: 548900,
      originalPrice: 587100,
      discountRate: 7,
      image: productCounter,
      category: 'sensor',
    },
  ],
}

// logoHeight: 로고마다 원본 여백·비율이 달라서 눈으로 볼 때 크기가 비슷해 보이도록 따로 맞춘 높이(px)
export const BRANDS = [
  { id: 'mitutoyo', logo: 'Mitutoyo', logoImage: logoMitutoyo, logoHeight: 28, name: '미쓰도요' },
  { id: 'dormer', logo: 'DORMER', logoImage: logoDormer, logoHeight: 32, name: '돌머' },
  { id: 'shs', logo: 'SHS', logoImage: logoShs, logoHeight: 26, name: 'SHS' },
  { id: 'sk', logo: 'SK', logoImage: logoSk, logoHeight: 32, name: 'SK' },
  { id: 'kanetec', logo: 'KANETEC', logoImage: logoKanetec, logoHeight: 38, name: '가네텍' },
  { id: 'tohnichi', logo: 'TOHNICHI', logoImage: logoTohnichi, logoHeight: 28, name: '토니치' },
]

// 기존 덕명눈솔 쇼핑몰(mitutoyosquare.com) 푸터와 헤더에 공개된 정보 그대로
export const COMPANY_INFO = {
  name: '(주)덕명눈솔',
  ceo: '정상권',
  businessNumber: '605-81-24354',
  salesNumber: '2020-부산해운대-0200',
  address: '부산 해운대구 센텀중앙로 97 3801, 3802, 3803호 (재송동, 센텀스카이비즈)',
  email: 'shop@duckmyoung.com',
  tel: '1644-9879',
  officeTel: '051-714-0949',
  officeTel2: '02-898-2003',
  fax: '051-775-9622', // officeTel(051-714-0949)과 짝
  fax2: '02-6112-7806', // officeTel2(02-898-2003)과 짝 — 2026-12-29 추가
  hours: '평일 09:00 ~ 18:00',
  holiday: '일요일 및 공휴일은 휴무',
  delivery: '배송마감 오후 4시 (주말 및 공휴일 휴무)',
  bank: '국민은행 954601-01-125611',
  accountNumber: '954601-01-125611',
  accountHolder: '(주)덕명눈솔',
}

// 카카오톡 채널 상담 주소 (예: 'https://pf.kakao.com/_xxxxxx/chat')
// 비어 있으면 헤더의 '카카오 상담' 버튼을 눌렀을 때 준비 중 안내가 뜸 → 실제 주소를 받으면 여기에 넣기
export const KAKAO_CHANNEL_URL = ''

export const FOOTER_LINKS = [
  { id: 'about', label: '회사소개', action: { type: 'scroll', target: 'company' } },
  { id: 'terms', label: '서비스이용약관', action: { type: 'soon' } },
  { id: 'privacy', label: '개인정보처리방침', action: { type: 'soon' } },
  { id: 'mypage', label: '마이페이지', action: { type: 'soon' } },
]

export const COMPANY_INTRO = {
  name: '(주)덕명눈솔',
  title: '한국 미쓰도요 공식대리점',
  descriptions: [
    '(주)덕명눈솔은 40년 이상의 노하우를 가진',
    '믿음과 신뢰의 MITUTOYO 한국 공식 대리점 입니다',
  ],
  // 숫자로 보여주는 신뢰 요소 (모두 기존 사이트에 공개된 정보)
  years: '40',
  yearsLabel: '년 이상의 노하우',
}

// 푸터 SNS 아이콘 (서비스 대표 색상)
export const SOCIAL_LINKS = [
  { id: 'facebook', label: '페이스북', bgcolor: '#3B5998', color: '#fff' },
  { id: 'twitter', label: '트위터', bgcolor: '#1DA1F2', color: '#fff' },
  { id: 'googleplus', label: '구글플러스', bgcolor: '#DD4B39', color: '#fff' },
  { id: 'youtube', label: '유튜브', bgcolor: '#E52D27', color: '#fff' },
  { id: 'instagram', label: '인스타그램', bgcolor: '#3F729B', color: '#fff' },
  { id: 'band', label: '밴드', bgcolor: '#333333', color: '#fff' },
  { id: 'kakaostory', label: '카카오스토리', bgcolor: '#FFCD00', color: '#3A1D1D' },
  { id: 'pinterest', label: '핀터레스트', bgcolor: '#CB2027', color: '#fff' },
]

// 푸터 공지사항 (기존 사이트에 올라와 있는 내용)
export const NOTICES = [{ id: 1, title: '디지매틱 캘리퍼스 가품(유사품)주의', date: '2022-06-17' }]

// 검색창에 입력 전(빈 칸) 포커스하면 보여줄 추천·인기 검색어. 실제 검색 통계가 없어 임시로 넣은 값
// (레퍼런스: 검색창_래퍼런스.png) — 나중에 실제 검색 데이터가 생기면 교체
export const SEARCH_RECOMMENDED_KEYWORDS = ['디지매틱 캘리퍼스', '외측 마이크로미터', '하이트게이지', '다이얼 인디케이터', '블록게이지', '나사게이지']

export const SEARCH_POPULAR_KEYWORDS = [
  '디지매틱 캘리퍼스',
  '외측 마이크로미터',
  '하이트게이지',
  '다이얼 인디케이터',
  '블록게이지',
  '핀게이지',
  '나사게이지',
  '정반',
  '3차원 측정기',
  '화상측정기',
]

// 상품 상세 페이지 (기존 쇼핑몰 상세페이지 레퍼런스 내용 그대로). key = 제품코드 = 주소(#/product/제품코드)
// image가 null이면 회색 플레이스홀더로 표시됨 → 이미지를 받으면 import 해서 넣으면 됨
// paths: 상단 분류 선택 3단계 중 2·3단계 (1단계는 CATEGORIES에서 가져옴)
export const PRODUCT_DETAILS = {
  '293-100-20': {
    id: 'detail-293-100-20',
    code: '293-100-20',
    categoryId: 'micrometer',
    paths: ['외측 마이크로미터 표준외측', '디지매틱 경제형'],
    name: '디지매틱 외측 마이크로-고정도 ,0.1μm',
    brand: 'Mitutoyo-Japan',
    price: 1606800,
    image: detailMicrometer,
    // 원본 사진에 흰 여백이 넓어서 제품이 작게 보임 → 확대해서 표시 (1 = 원래 크기)
    imageZoom: 1.76,
    size: '0-25mm',
    resolution: '0.0001/0.0005',
    accuracy: '±0.5μm',
    feature: '방열커버 부착 특허 출원중.측정면:3.2/분해능:2단전환',
    shipping: '주문시 결제',
    consultant: '김형섭',
    // 카탈로그 섹션 시범 적용 (2026-12-17 피드백, 외측 마이크로미터만 우선)
    catalogImages: getCatalogImages('293-100-20'),
    related: [
      { id: '293-100-20-r1', code: '126-126', name: '디지매틱 외측 마이크로 - 고정도, 0.1μm', delivery: '즉시납품', size: '0-25mm(0.01)', price: 250400, image: detailMicrometer, imageZoom: 1.6 },
      { id: '293-100-20-r2', code: '126-126', name: '디지매틱 외측 마이크로 - 고정도, 0.1μm', delivery: '즉시납품', size: '0-25mm(0.01)', price: 319100, image: detailMicrometer, imageZoom: 1.6 },
      { id: '293-100-20-r3', code: '126-126-31', name: '디지매틱 외측 마이크로 - 고정도, 0.1μm', delivery: '90일납품', size: '0-25mm(0.01)', price: 356700, image: detailMicrometer, imageZoom: 1.6 },
      { id: '293-100-20-r4', code: '126-732-31', name: '디지매틱 외측 마이크로 - 고정도, 0.1μm', delivery: '즉시납품', size: '0-25mm(0.01)', price: 400800, image: detailMicrometer, imageZoom: 1.6 },
      { id: '293-100-20-r5', code: '126-521', name: '디지매틱 외측 마이크로 - 고정도, 0.1μm', delivery: '90일납품', size: '0-25mm(0.01)', price: 436900, image: detailMicrometer, imageZoom: 1.6 },
    ],
  },
}

// 장바구니·견적 목록에서 한 상품당 담을 수 있는 최대 수량
export const MAX_ORDER_QUANTITY = 99
