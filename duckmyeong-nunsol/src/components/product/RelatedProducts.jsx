import { Box } from '@mui/material'
import RelatedProductsTable from './RelatedProductsTable'
import RelatedProductsCards from './RelatedProductsCards'

// 상세 페이지 아래쪽 '관련 상품' 영역의 디자인 선택
// 1 = 관련상품1 (표형: 상품이 세로줄, 항목이 가로줄인 비교표)
// 2 = 관련상품2 (카드형: 상품마다 카드 1장)
// 이 숫자만 바꾸면 디자인이 바뀜
const RELATED_PRODUCTS_VERSION = 1

// 관련 상품 칸 수를 6개로 고정(2026-12-17 피드백). 실제 관련 상품이 이보다 적으면(그 분류에 상품
// 자체가 적어서) 빈 칸으로 채워, 칸 크기가 늘어나지 않고 6개일 때와 같은 너비를 유지하게 함
const RELATED_SLOT_COUNT = 6

const RelatedProducts = ({ products, brand }) => {
  // 관련 상품이 하나도 없으면(그 분류 상품이 전부 가격문의라서 등) 표/카드 대신 안내 문구만 보여줌
  if (products.length === 0) {
    return (
      <Box
        component="section"
        aria-label="관련 상품"
        sx={{
          py: 6,
          textAlign: 'center',
          border: '1px solid #E8EAED',
          borderRadius: 2,
          color: 'text.secondary',
          fontSize: '0.875rem',
        }}
      >
        관련 상품이 없어요
      </Box>
    )
  }

  // 모자란 칸은 null로 채움 — 각 디자인(표형/카드형)이 null을 빈 칸으로 그려줌
  const padded =
    products.length < RELATED_SLOT_COUNT
      ? [...products, ...Array(RELATED_SLOT_COUNT - products.length).fill(null)]
      : products

  return RELATED_PRODUCTS_VERSION === 1 ? (
    <RelatedProductsTable products={padded} brand={brand} />
  ) : (
    <RelatedProductsCards products={padded} brand={brand} />
  )
}

export default RelatedProducts
