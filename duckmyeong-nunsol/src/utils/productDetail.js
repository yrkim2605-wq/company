// 분류 페이지의 상품 하나 → 상세 페이지(ProductDetail) 화면에 맞는 모양
// 직접 만든 상세 데이터(siteData의 PRODUCT_DETAILS)와 같은 항목 이름을 씀
import { getCatalogImages } from '../constants/catalogImages'

// '카탈로그' 섹션 적용 범위: 외측 마이크로미터(40) 전체 (2026-12-17)
const CATALOG_PILOT_SOURCE_IDS = new Set(['40'])

const RELATED_LIMIT = 5 // 관련 상품 최대 개수
// 기존 쇼핑몰 사진은 흰 여백이 있어서 살짝 확대. 캘리퍼스처럼 긴 제품도 양끝이 잘리지 않도록 1.1배
// (293-100-20 상세 페이지의 1.76배는 마이크로미터 사진에 맞춘 값이라 여기서는 쓰지 않음)
const DEFAULT_IMAGE_ZOOM = 1.1
// 상세 페이지 대표 이미지는 293-100-20과 같은 비율로 10% 더 확대
const DETAIL_IMAGE_ZOOM = 1.21

const BRAND_NAMES = { mitutoyo: 'Mitutoyo' }

const findSpec = (specs, labels) => specs.find((spec) => labels.includes(spec.label))?.value ?? '-'

// 재고 표시 → 관련 상품 표의 '납기' 칸 (재고보유는 즉시납품으로)
const toDelivery = (stock) => (stock === '재고보유' ? '즉시납품' : stock || '재고문의')

export const toDetailProduct = (page, product) => {
  const specs = product.allSpecs ?? product.specs ?? []
  const subCategory = page.subCategories.find((sub) => sub.id === product.subId)

  // 관련 상품: 같은 3차 분류(없으면 같은 2차 분류)의 다른 상품 중 가격이 있는 것
  const siblings = page.products.filter((other) => other.id !== product.id && other.price !== null)
  const sameSub = product.subId ? siblings.filter((other) => other.subId === product.subId) : []
  const related = (sameSub.length > 0 ? sameSub : siblings).slice(0, RELATED_LIMIT).map((other) => ({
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
        .map((spec) => spec.value)
        .join(' / ') || '-',
    shipping: '주문시 결제',
    consultant: '대표전화 상담',
    stock: product.stock,
    // 상단 경로에 쓰는 정보
    listPath: `/category/${page.id}`,
    listTitle: page.title,
    subName: subCategory?.name ?? null,
    related,
    catalogImages: CATALOG_PILOT_SOURCE_IDS.has(page.parentId) ? getCatalogImages(product.code) : null,
  }
}
