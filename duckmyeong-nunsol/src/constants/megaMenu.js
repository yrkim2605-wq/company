// 상단 '전체 카테고리'를 누르면 열리는 큰 메뉴(메가메뉴) 데이터
// 레퍼런스: 이미지/래퍼런스_2차 카테고리.png
//
// 왼쪽 목록 1줄 = 1차 분류
//   brands     : 왼쪽에 보여줄 브랜드 로고 (BRANDS의 id). 비어 있으면 로고 자리를 비워 둠
//   categoryId : 이미 사이트에 있는 분류(CATEGORIES)와 연결. 누르면 그 분류 상품 목록(또는 상세 페이지)으로 이동
//                없으면 '준비 중' 안내가 뜸
//   groups     : 오른쪽에 보여줄 2차 분류 묶음. 없으면 오른쪽에 '세부 분류 준비 중' 안내와 상품 보기 버튼만 보여줌
//                → 실제 2차·3차 분류 목록을 받으면 여기에 채워 넣으면 됨
import caliper from '../assets/category/caliper.jpg'
import micrometer from '../assets/category/micrometer.jpg'

export const MEGA_MENU_CATEGORIES = [
  { id: 'equipment', name: '측정장비', brands: ['mitutoyo'], categoryId: 'equipment' },
  { id: 'optical', name: '광학측정', brands: ['mitutoyo'], categoryId: 'optical' },
  {
    id: 'caliper',
    name: '캘리퍼스 측정',
    brands: ['mitutoyo'],
    categoryId: 'caliper',
    groups: [
      {
        id: 'digimatic',
        name: '디지매틱',
        items: [
          { id: 'digimatic-standard', name: '디지매틱-표준형', image: caliper },
          { id: 'knife-edge', name: '캘리퍼스-나이프엣지', image: caliper },
          { id: 'blade', name: '캘리퍼스-브레이드', image: caliper },
        ],
      },
    ],
  },
  {
    id: 'micrometer',
    name: '외측 마이크로미터',
    brands: ['mitutoyo'],
    categoryId: 'micrometer',
    // 외측 마이크로미터 상세 페이지(293-100-20)의 분류 경로와 같음
    groups: [
      {
        id: 'digimatic-outside',
        name: '디지매틱-표준외측',
        items: [{ id: 'digimatic-economy', name: '디지매틱 경제형', image: micrometer }],
      },
    ],
  },
  { id: 'indicator', name: '인디게이터 측정', brands: ['mitutoyo'], categoryId: 'indicator' },
  { id: 'bore', name: '내측/보어 측정', brands: ['mitutoyo'], categoryId: 'bore' },
  { id: 'height', name: '높이/깊이 측정', brands: ['mitutoyo'], categoryId: 'height' },
  { id: 'sensor', name: '정밀센서 측정', brands: ['mitutoyo'] },
  { id: 'reference', name: '기준/규범 측정', brands: ['mitutoyo'], categoryId: 'reference' },
  { id: 'data-system', name: '데이터 시스템', brands: ['mitutoyo'] },
  { id: 'thread-gauge', name: '나사/한계 게이지', brands: ['shs', 'sk'] },
  { id: 'pin-gauge', name: '핀/링/한계 게이지', brands: ['sk'] },
  { id: 'angle', name: '규범/각도 측정', brands: ['sk'] },
  { id: 'hardness', name: '광학/경도 측정', brands: ['sk'] },
  { id: 'torque', name: '토크렌치', brands: ['tohnichi'] },
  { id: 'magnetic', name: '마그네틱기기', brands: ['kanetec'] },
  { id: 'environment', name: '환경/측량계측기', brands: [] },
  { id: 'electric', name: '전기/전자계측기', brands: [] },
  { id: 'accessory', name: '측정보조구', brands: [] },
  { id: 'tap', name: '탭/다이스', brands: [] },
  { id: 'drill', name: '드릴', brands: ['dormer'] },
  { id: 'reamer', name: '센터/항공/리머', brands: ['dormer'] },
  { id: 'endmill', name: '엔드밀/커터', brands: ['dormer'] },
]
