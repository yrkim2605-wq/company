import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Box, Button, Container, Typography } from '@mui/material'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import CategoryCards from '../components/home/CategoryCards'
import CategoryPathSelect from '../components/product/CategoryPathSelect'
import ProductImageZoom from '../components/product/ProductImageZoom'
import ProductInfoTable from '../components/product/ProductInfoTable'
import RelatedProducts from '../components/product/RelatedProducts'
import ImagePlaceholder from '../components/common/ImagePlaceholder'
import ProductName from '../components/common/ProductName'
import { PRODUCT_DETAILS } from '../constants/siteData'
import useShop from '../hooks/useShop'
import usePageTitle from '../hooks/usePageTitle'

// 버튼 3개 공통 모양
const actionButtonSx = { height: 48, fontSize: '1rem', fontWeight: 700, borderRadius: 1 }

// 상품 상세 화면 (직접 만든 상세 데이터와 분류 페이지 상품이 함께 씀)
// pathNav: 상단 분류 경로를 바꿔 넣을 때 (없으면 대분류 > 중분류 > 소분류 선택창)
// product.price가 null이면 '가격문의' 상품: 구매 버튼 대신 견적 요청만 보여줌
export const ProductDetail = ({ product, onSelectCategory, pathNav }) => {
  usePageTitle(`${product.name} | DMNS 덕명눈솔`)
  const [quantity, setQuantity] = useState(1)
  const { addToCart, addToQuote, openCart, notify } = useShop()
  const navigate = useNavigate()
  const cartProduct = { id: product.id, name: product.name, brand: product.brand, price: product.price, image: product.image }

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
          {/* 왼쪽 끝은 상품 이미지, 오른쪽 끝은 정보 표의 선에 맞춤 */}
          <Box sx={{ mt: { xs: 1, md: 2 } }}>
            {pathNav ?? <CategoryPathSelect categoryId={product.categoryId} paths={product.paths} onSelectCategory={onSelectCategory} />}
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '4fr 8fr' },
              gap: { xs: 2.5, md: 3 },
              alignItems: 'stretch',
              mt: { xs: 3, md: 4 },
            }}
          >
            {/* 상품 이미지 + 기능/특징 (지금은 비워둠: siteData의 image에 넣으면 표시됨)
                가로폭은 칸 그대로 두고, 세로만 정사각형보다 낮춰서 기능/특징 칸이 위로 올라오게 함.
                기능/특징 칸은 flex:1로 늘어나서 바로구매/장바구니 버튼 줄과 아래쪽 끝을 맞춤 */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignSelf: product.feature && product.feature !== '-' ? 'stretch' : 'start',
              }}
            >
              <Box
                sx={{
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
              </Box>

              {product.feature && product.feature !== '-' && (
                <Box
                  sx={{
                    mt: 1.5,
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    border: '1px solid #E5E7EB',
                    borderRadius: 1,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      px: 1.5,
                      py: 0.75,
                      bgcolor: '#F7F8FA',
                      borderBottom: '1px solid #E5E7EB',
                      fontSize: '0.8125rem',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    기능/특징
                  </Box>
                  <Typography sx={{ px: 1.5, py: 1.25, fontSize: '0.8125rem', lineHeight: 1.6, wordBreak: 'keep-all', overflowY: 'auto' }}>
                    {product.feature}
                  </Typography>
                </Box>
              )}
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h2"
                component="h1"
                sx={{
                  display: 'inline-block',
                  maxWidth: '100%',
                  mb: 1.5,
                  px: 2,
                  py: 0.75,
                  bgcolor: '#2B2D31',
                  color: '#fff',
                  borderLeft: '6px solid',
                  borderLeftColor: 'primary.main',
                  fontSize: { xs: '1rem', md: '1.125rem' },
                  lineHeight: 1.5,
                  wordBreak: 'keep-all',
                }}
              >
                <ProductName name={product.name} />
              </Typography>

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
            </Box>
          </Box>

          {/* 관련 상품이 없으면 이 영역을 숨김 */}
          {product.related?.length > 0 && (
            <Box sx={{ mt: { xs: 6, md: 8 }, maxWidth: 880, mx: 'auto' }}>
              <RelatedProducts products={product.related} brand={product.brand} />
            </Box>
          )}
        </Box>
      </Container>
    </>
  )
}

// 주소(#/product/제품코드)로 상품을 찾아서 보여줌. 없는 코드면 홈으로
const ProductDetailPage = ({ onSelectCategory }) => {
  const { productCode } = useParams()
  const product = PRODUCT_DETAILS[productCode]

  if (!product) return <Navigate to="/" replace />

  // key: 다른 상품으로 바뀌면 수량 등 상태를 처음부터 다시 시작
  return <ProductDetail key={product.code} product={product} onSelectCategory={onSelectCategory} />
}

export default ProductDetailPage
