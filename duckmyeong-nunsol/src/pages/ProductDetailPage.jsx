import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Box, Button, Container, IconButton, Typography } from '@mui/material'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import SearchIcon from '@mui/icons-material/Search'
import CategoryCards from '../components/home/CategoryCards'
import CategoryPathSelect from '../components/product/CategoryPathSelect'
import ProductImageZoom from '../components/product/ProductImageZoom'
import ProductInfoTable from '../components/product/ProductInfoTable'
import RelatedProducts from '../components/product/RelatedProducts'
import CatalogViewer from '../components/product/CatalogViewer'
import ImagePlaceholder from '../components/common/ImagePlaceholder'
import ProductName from '../components/common/ProductName'
import { PRODUCT_DETAILS } from '../constants/siteData'
import { CATEGORY_LIST_PAGES } from '../constants/categoryList'
import { getRelatedProducts } from '../utils/productDetail'
import { splitNameSubtitle } from '../utils/productName'
import useShop from '../hooks/useShop'
import usePageTitle from '../hooks/usePageTitle'

// 버튼 3개 공통 모양
const actionButtonSx = { height: 48, fontSize: '1rem', fontWeight: 700, borderRadius: 1 }

// 방수(IP 등급)·데이터 출력(SPC) 여부: 분해능/급수 값이나 '기능/특징·용도·참고'에 적힌 표시로 판단.
// 이름에 '방수'·'출력'·'고정도'가 들어간 경우도 방수 제품으로 봄(293-100-20처럼 IP 표시 없이
// 고정도 상품도 방수인 경우가 있음) — 2026-12-21 피드백으로 상품명 뒤에 방수O/X·출력O/X 표시
const WATERPROOF_PATTERN = /IP\d{2}/i
const hasWaterproof = (product) =>
  WATERPROOF_PATTERN.test(`${product.resolution ?? ''} ${product.feature ?? ''}`) ||
  product.name.includes('방수') ||
  product.name.includes('고정도')
const hasOutput = (product) => /SPC/i.test(`${product.resolution ?? ''} ${product.feature ?? ''}`) || product.name.includes('출력')

// 상품 상세 화면 (직접 만든 상세 데이터와 분류 페이지 상품이 함께 씀)
// pathNav: 상단 분류 경로를 바꿀 때 (없으면 대분류 > 중분류 > 소분류 선택창)
// product.price가 null이면 '가격문의' 상품: 구매 버튼 대신 견적 요청만 보여줌
export const ProductDetail = ({ product, onSelectCategory, pathNav }) => {
  // 브라우저 탭 제목은 "이름 = 부가설명" 패턴의 "=" 기호 없이 이름 부분만 (2026-12-21: 탭 제목에
  // "=" 글자가 그대로 보이던 것을 발견해 고침. 화면의 상품명(ProductName)은 원래부터 그렇게 보여줌)
  usePageTitle(`${splitNameSubtitle(product.name).title} | DMNS 덕명눈솔`)
  const [quantity, setQuantity] = useState(1)
  // 카탈로그 뷰어에서 지금 보는 페이지. null이면 닫힘 (2026-12-17: 돋보기·썸네일 둘 다 이걸로 염)
  const [catalogIndex, setCatalogIndex] = useState(null)
  const { addToCart, addToQuote, openCart, notify } = useShop()
  const navigate = useNavigate()
  const cartProduct = { id: product.id, name: product.name, brand: product.brand, price: product.price, image: product.image }
  const waterproof = hasWaterproof(product)
  const output = hasOutput(product)

  // 바로구매: 장바구니에 담고 바로 장바구니 창을 열어 결제로 이어지게 함
  const handleBuyNow = () => {
    addToCart(cartProduct, quantity)
    openCart()
  }

  const handleQuote = () => {
    addToQuote(cartProduct, quantity)
    notify('견적 목록에 담았어요', 'success')
    navigate('/quote')
  }

  return (
    <>
      <CategoryCards selectedId={product.categoryId} onSelect={onSelectCategory} />
      <Container maxWidth="lg" sx={{ pb: { xs: 6, md: 10 } }}>
        <Box sx={{ maxWidth: 1080, mx: 'auto' }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '4fr 8fr' },
              gap: { xs: 2.5, md: 3 },
              alignItems: 'stretch',
              mt: { xs: 2, md: 3 },
            }}
          >
            {/* 상품 이미지 + 기능/특징. 오른쪽 칸(분류 경로+상품명+정보표+버튼, 이미지 없는 영역)과
                세로 높이를 맞춰서 늘어나는 건 이미지 칸: 기능/특징은 내용 높이만큼만, 남는 공간은 이미지가 다 차지 */}
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <Box
                sx={{
                  position: 'relative',
                  border: '1px solid #E5E7EB',
                  borderRadius: 1,
                  overflow: 'hidden',
                  aspectRatio: '4 / 3',
                  flexShrink: 0,
                }}
              >
                {product.image ? (
                  <ProductImageZoom src={product.image} alt={product.name} zoom={product.imageZoom} />
                ) : (
                  <ImagePlaceholder label="상품 이미지" sx={{ height: '100%' }} />
                )}
                {/* 카탈로그 사진이 있는 상품만 돋보기로 팝업 미리보기 가능 (2026-12-17 피드백:
                    돋보기는 카탈로그를 보여줘야 함 — 기존처럼 사진+정보표 팝업이 아님) */}
                {product.catalogImages?.length > 0 && (
                  <IconButton
                    aria-label="카탈로그 보기"
                    onClick={() => setCatalogIndex(0)}
                    sx={{
                      position: 'absolute',
                      right: 8,
                      bottom: 8,
                      width: 40,
                      height: 40,
                      bgcolor: '#fff',
                      border: '1px solid #E5E7EB',
                      boxShadow: '0 2px 8px rgba(17,24,39,0.2)',
                      '&:hover': { bgcolor: '#FFF4ED', borderColor: 'primary.main' },
                    }}
                  >
                    <SearchIcon sx={{ fontSize: 22, color: 'primary.main' }} />
                  </IconButton>
                )}
              </Box>

              {/* 상품 이미지 바로 아래 보조 사진 (토크조정 마이크로미터의 측정력 조정 장치 등) — 2026-12-18 */}
              {product.extraImage && (
                <Box
                  component="img"
                  src={product.extraImage}
                  alt={`${product.name} 측정력 조정 장치`}
                  sx={{
                    mt: 1.5,
                    width: '100%',
                    display: 'block',
                    border: '1px solid #E5E7EB',
                    borderRadius: 1,
                  }}
                />
              )}

              {product.feature && product.feature !== '-' && (
                <Box
                  sx={{
                    mt: 1.5,
                    flex: { md: 1 },
                    minHeight: { md: 0 },
                    display: 'flex',
                    flexDirection: 'column',
                    border: '1px solid #FFDCC0',
                    borderRadius: 1,
                    overflow: 'hidden',
                  }}
                >
                  {/* 눈에 더 잘 띄도록 회색 대신 연한 주황색으로 — 2026-12-21 피드백. 제목은 주황 글씨 대신
                      진한 색 + 왼쪽 주황 막대로, 본문은 14px/굵기 600 + 세로 중앙 정렬로 가독성 개선 */}
                  <Box
                    sx={{
                      px: 1.5,
                      py: 0.75,
                      bgcolor: '#FFE9D4',
                      borderBottom: '1px solid #FFDCC0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.75,
                      fontSize: '0.8125rem',
                      fontWeight: 700,
                      color: '#292929',
                      flexShrink: 0,
                    }}
                  >
                    <Box component="span" sx={{ width: 3, height: 14, bgcolor: 'primary.main', flexShrink: 0 }} />
                    기능/특징
                  </Box>
                  <Typography
                    sx={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      px: 1.5,
                      py: 1.25,
                      fontSize: '0.875rem',
                      fontWeight: 700,
                      lineHeight: 1.6,
                      wordBreak: 'keep-all',
                    }}
                  >
                    {product.feature}
                  </Typography>
                </Box>
              )}
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Box sx={{ mb: { xs: 3, md: 4 } }}>
                {pathNav ?? <CategoryPathSelect categoryId={product.categoryId} paths={product.paths} onSelectCategory={onSelectCategory} />}
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  width: '100%',
                  mb: 1.5,
                  px: 2,
                  py: 0.75,
                  bgcolor: '#2B2D31',
                  color: '#fff',
                  borderLeft: '6px solid',
                  borderLeftColor: 'primary.main',
                }}
              >
                <Typography
                  variant="h2"
                  component="h1"
                  sx={{ fontSize: { xs: '1rem', md: '1.125rem' }, lineHeight: 1.5, wordBreak: 'keep-all' }}
                >
                  <ProductName name={product.name} />
                  <Box component="span" sx={{ ml: 1, fontWeight: 500, color: '#D1D5DB', whiteSpace: 'nowrap' }}>
                    방수{waterproof ? 'O' : 'X'} · 출력{output ? 'O' : 'X'}
                  </Box>
                </Typography>
                <Typography sx={{ flexShrink: 0, fontSize: '0.8125rem', color: '#E5E7EB' }}>japan-mitutoyo</Typography>
              </Box>

              <ProductInfoTable product={product} quantity={quantity} onChangeQuantity={setQuantity} />

              {product.price === null ? (
                <Button fullWidth variant="contained" startIcon={<DescriptionOutlinedIcon />} onClick={handleQuote} sx={{ ...actionButtonSx, mt: 2 }}>
                  견적 요청
                </Button>
              ) : (
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: { xs: 1, md: 1.5 }, mt: 2 }}>
                  <Button
                    variant="contained"
                    color="secondary"
                    startIcon={<CreditCardIcon />}
                    onClick={handleBuyNow}
                    sx={{ ...actionButtonSx, bgcolor: '#2B2D31', '&:hover': { bgcolor: '#111' } }}
                  >
                    바로구매
                  </Button>
                  <Button
                    variant="outlined"
                    color="inherit"
                    startIcon={<ShoppingCartOutlinedIcon />}
                    onClick={() => addToCart(cartProduct, quantity)}
                    sx={{ ...actionButtonSx, borderColor: '#9CA3AF' }}
                  >
                    장바구니
                  </Button>
                  <Button variant="contained" startIcon={<DescriptionOutlinedIcon />} onClick={handleQuote} sx={actionButtonSx}>
                    견적서
                  </Button>
                </Box>
              )}
              <Typography sx={{ mt: 1, fontSize: '0.75rem', color: '#9CA3AF', textAlign: 'right' }}>
                배송비는 주문 시 결제됩니다
              </Typography>
            </Box>
          </Box>

          {/* 관련 상품이 하나도 없어도 '없다'고 안내하는 영역은 보여줌(2026-12-17 피드백). 위쪽
              기능/특징 칸 왼쪽 끝 ~ 견적서 버튼 오른쪽 끝과 너비가 맞도록 너비를 따로 좁히지 않고
              부모(maxWidth 1080) 그대로 씀 */}
          {product.related && (
            <Box sx={{ mt: { xs: 6, md: 8 } }}>
              <RelatedProducts products={product.related} brand={product.brand} />
            </Box>
          )}

          {/* 카탈로그 섹션 시범 적용(2026-12-16, 외측 마이크로미터만): 기존 쇼핑몰 상세 페이지의
              PDF 카탈로그 페이지 사진을 그대로 보여줌. 이미지가 없는 상품은 섹션 자체가 안 보임.
              (2026-12-17: 돋보기 팝업만 썸네일+뷰어로 바꾸고, 여기는 그대로 두라는 피드백) */}
          {product.catalogImages?.length > 0 && (
            <Box sx={{ mt: { xs: 6, md: 8 } }}>
              <Box sx={{ px: 1.5, py: 1, bgcolor: '#F7F8FA', border: '1px solid #E5E7EB', borderBottom: 'none', borderRadius: '4px 4px 0 0', fontSize: '0.9375rem', fontWeight: 700 }}>
                카탈로그
              </Box>
              <Box sx={{ border: '1px solid #E5E7EB', borderRadius: '0 0 4px 4px', overflow: 'hidden' }}>
                {product.catalogImages.map((src, index) => (
                  <Box
                    key={index}
                    component="img"
                    src={src}
                    alt={`${product.name} 카탈로그 ${index + 1}페이지`}
                    sx={{ width: '100%', display: 'block' }}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </Container>

      {/* 돋보기 아이콘으로 여는 카탈로그 뷰어: 확대·페이지 넘김 가능 (2026-12-17 피드백) */}
      <CatalogViewer
        images={product.catalogImages ?? []}
        index={catalogIndex}
        onChangeIndex={setCatalogIndex}
        onClose={() => setCatalogIndex(null)}
        title={product.name}
      />
    </>
  )
}

// 주소(#/product/제품코드)로 상품을 찾아서 보여줌. 없는 코드면 홈으로
// 293-100-20은 '디지매틱-표준외측'(4010) 분류에도 실제 상품으로 들어있어서, 손으로 적어둔
// 관련상품(related) 대신 그 분류의 진짜 다른 상품으로 자동 채움 — 다른 상품들과 같은 기준(6개)을
// 맞추려는 2026-12-21 피드백. PRODUCT_DETAILS에 이 상품 하나만 있어서 다른 코드는 영향 없음
const withAutoRelated = (product) => {
  const listPage = CATEGORY_LIST_PAGES['4010']
  const listProduct = listPage?.products.find((item) => item.code === product.code)
  if (!listProduct) return product
  return { ...product, related: getRelatedProducts(listPage, listProduct) }
}

const ProductDetailPage = ({ onSelectCategory }) => {
  const { productCode } = useParams()
  const rawProduct = PRODUCT_DETAILS[productCode]
  const product = rawProduct && withAutoRelated(rawProduct)

  if (!product) return <Navigate to="/" replace />

  // key: 다른 상품으로 바뀌면 수량 등 상태를 처음부터 다시 시작
  return <ProductDetail key={product.code} product={product} onSelectCategory={onSelectCategory} />
}

export default ProductDetailPage
