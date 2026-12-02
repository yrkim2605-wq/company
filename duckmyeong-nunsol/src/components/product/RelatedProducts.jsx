import RelatedProductsTable from './RelatedProductsTable'
import RelatedProductsCards from './RelatedProductsCards'

// 상세 페이지 아래쪽 '관련 상품' 영역의 디자인 선택
// 1 = 관련상품1 (표형: 상품이 세로줄, 항목이 가로줄인 비교표)
// 2 = 관련상품2 (카드형: 상품마다 카드 1장)
// 이 숫자만 바꾸면 디자인이 바뀜
const RELATED_PRODUCTS_VERSION = 1

const RelatedProducts = (props) =>
  RELATED_PRODUCTS_VERSION === 1 ? <RelatedProductsTable {...props} /> : <RelatedProductsCards {...props} />

export default RelatedProducts
