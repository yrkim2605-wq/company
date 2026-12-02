// 관련 상품을 장바구니·견적에 담을 때 쓰는 상품 정보
// 이름이 같은 관련 상품이 많아서 이름 뒤에 코드를 붙여 구분
export const toCartProduct = (product, brand) => ({
  id: product.id,
  name: `${product.name} (${product.code})`,
  brand,
  price: product.price,
  image: product.image,
})
