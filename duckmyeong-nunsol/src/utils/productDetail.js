// 분류 페이지의 상품 하나 → 상세 페이지(ProductDetail) 화면에 맞는 모양
// 직접 만든 상세 데이터(siteData의 PRODUCT_DETAILS)와 같은 항목 이름을 씀
import { getCatalogImages } from '../constants/catalogImages'
import { getExtraImage } from '../constants/extraImages'

const RELATED_LIMIT = 6 // 관련 상품 개수 (2026-12-17 피드백: 5개 → 6개로 고정. 3차 분류 상품이
// 모자라면 같은 2차 분류 다른 상품으로 채움 — 그래도 2차 분류 전체가 6개가 안 되면 있는 만큼만 보여줌)
// 기존 쇼핑몰 사진은 흰 여백이 있어서 살짝 확대. 캘리퍼스처럼 긴 제품도 양끝이 잘리지 않도록 1.1배
// (293-100-20 상세 페이지의 1.76배는 마이크로미터 사진에 맞춘 값이라 여기서는 쓰지 않음)
const DEFAULT_IMAGE_ZOOM = 1.1
// 상세 페이지 대표 이미지는 293-100-20과 같은 비율로 10% 더 확대
const DETAIL_IMAGE_ZOOM = 1.21

const BRAND_NAMES = { mitutoyo: 'Mitutoyo' }

const findSpec = (specs, labels) => specs.find((spec) => labels.includes(spec.label))?.value ?? '-'

// 사진이 아직 없는 12개 상품(나이프 엣지·포인트·블레이드·튜브 캘리퍼스)의 '참고' 사양에 내부용
// "(임시 등록)" 메모가 그대로 남아있어 고객에게 보이고 있었음 — 2026-12-21 피드백으로 화면에서는 지움
const stripInternalNote = (text) => text.replace(/\s*\(임시\s*등록\)/g, '').trim()

// 재고 표시 → 관련 상품 표의 '납기' 칸 (재고보유는 즉시납품으로)
const toDelivery = (stock) => (stock === '재고보유' ? '즉시납품' : stock || '재고문의')

// 관련 상품: 같은 3차 분류를 먼저 채우고, 그래도 모자라면 같은 2차 분류의 다른 상품으로 보충
// (가격이 있는 것만). 2차 분류 전체를 합쳐도 RELATED_LIMIT보다 적으면 있는 만큼만 보여줌
export const getRelatedProducts = (page, product) => {
  const siblings = page.products.filter((other) => other.id !== product.id && other.price !== null)
  const sameSub = product.subId ? siblings.filter((other) => other.subId === product.subId) : []
  const prioritized = sameSub.length > 0 ? [...sameSub, ...siblings.filter((other) => !sameSub.includes(other))] : siblings
  return prioritized.slice(0, RELATED_LIMIT).map((other) => ({
    id: other.id,
    code: other.code || '-',
    name: other.name,
    delivery: toDelivery(other.stock),
    size: findSpec(other.allSpecs ?? other.specs ?? [], ['규격', '측정범위']),
    price: other.price,
    image: other.image,
    imageZoom: DEFAULT_IMAGE_ZOOM,
    detailPath: other.detailPath,
  }))
}

export const toDetailProduct = (page, product) => {
  const specs = product.allSpecs ?? product.specs ?? []
  const subCategory = page.subCategories.find((sub) => sub.id === product.subId)
  const related = getRelatedProducts(page, product)

  return {
    id: product.id,
    code: product.code || '-',
    name: product.name,
    brand: BRAND_NAMES[product.brand] ?? product.brand ?? '-',
    price: product.price,
    image: product.image,
    imageZoom: DETAIL_IMAGE_ZOOM,
    size: findSpec(specs, ['규격', '측정범위']),
    resolution: findSpec(specs, ['분해능/급수', '분해능']),
    accuracy: findSpec(specs, ['정도']),
    // 기존 사이트의 '기능/특징'·'용도'·'참고'를 한 칸에 모아서 보여줌
    feature:
      specs
        .filter((spec) => ['기능/특징', '용도', '참고'].includes(spec.label))
        .map((spec) => stripInternalNote(spec.value))
        .filter(Boolean)
        .join(' / ') || '-',
    shipping: '주문시 결제',
    consultant: '대표전화 상담',
    stock: product.stock,
    // 상단 경로에 쓰는 정보
    listPath: `/category/${page.id}`,
    listTitle: page.title,
    subName: subCategory?.name ?? null,
    related,
    // 카탈로그 사진은 상품 코드로만 매핑되어 있어, 분류와 무관하게 코드 매핑이 있는 상품이면 모두 보여줌 (2026-12-17)
    catalogImages: getCatalogImages(product.code),
    // 상품 이미지 바로 아래에 보여줄 보조 사진(토크조정 마이크로미터의 측정력 조정 장치 등) — 2026-12-18
    extraImage: getExtraImage(product.code),
  }
}
