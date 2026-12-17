import { useState } from 'react'
import { Box, Button, ButtonBase, IconButton, Typography } from '@mui/material'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import ZoomInIcon from '@mui/icons-material/ZoomIn'
import ImagePlaceholder from '../common/ImagePlaceholder'
import ProductName from '../common/ProductName'
import RelatedQuickView from './RelatedQuickView'
import useShop from '../../hooks/useShop'
import { toCartProduct } from '../../utils/relatedProduct'

const BORDER_COLOR = '#E8EAED'

// 납기 배지: '즉시납품'은 초록색으로 눈에 띄게, 나머지(예: 90일납품)는 회색
const getDeliveryBadgeSx = (delivery) =>
  delivery === '즉시납품'
    ? { bgcolor: '#E8F5EC', color: '#1E7B3C' }
    : { bgcolor: '#F1F3F5', color: '#666' }

// 카드 안의 '규격' 같은 한 줄 정보 (왼쪽 이름, 오른쪽 값)
const InfoLine = ({ label, value }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, fontSize: '0.75rem' }}>
    <Box component="span" sx={{ color: 'text.secondary', flexShrink: 0 }}>
      {label}
    </Box>
    <Box component="span" sx={{ textAlign: 'right', wordBreak: 'keep-all' }}>
      {value}
    </Box>
  </Box>
)

// [관련상품2] 카드형 — 상세 페이지 아래쪽의 관련 상품 카드 목록
// 카드 1장 = 사진 → 코드·이름 → 납기·규격 → 가격 → 자세히보기 / 장바구니 버튼
// 한 줄에 PC 6장, 태블릿 3장, 휴대폰 2장 (2026-12-17 피드백: 관련 상품 개수를 6개로 고정해서,
// 다 채워졌을 때 한 줄에 딱 맞게 PC 열 수도 6으로 맞춤)
const RelatedProductsCards = ({ products, brand }) => {
  const { addToCart } = useShop()
  const [quickViewProduct, setQuickViewProduct] = useState(null)

  return (
    <Box component="section" aria-labelledby="related-products-title">
      <Typography id="related-products-title" component="h2" sx={{ fontSize: '1.125rem', fontWeight: 700, mb: 2 }}>
        관련 상품
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' },
          gap: { xs: 1.5, md: 2 },
        }}
      >
        {products.map((product, index) =>
          product ? (
          <Box
            key={product.id}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              border: `1px solid ${BORDER_COLOR}`,
              borderRadius: 2,
              overflow: 'hidden',
              bgcolor: '#fff',
              transition: 'transform .2s, box-shadow .2s, border-color .2s',
              // 마우스를 올리면 카드가 살짝 떠오름
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 20px rgba(0, 0, 0, 0.08)',
                borderColor: '#D5D8DD',
              },
              '&:hover img': { transform: `scale(${(product.imageZoom ?? 1) * 1.08})` },
            }}
          >
            {/* 사진을 눌러도 자세히보기 창이 열림 */}
            <ButtonBase
              aria-label={`${product.code} 자세히보기`}
              onClick={() => setQuickViewProduct(product)}
              sx={{
                display: 'block',
                bgcolor: '#F7F8FA',
                '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
              }}
            >
              {product.image ? (
                // 여백이 넓은 사진을 확대해서 보여줌 (칸 밖으로 나간 부분은 잘라냄)
                <Box sx={{ aspectRatio: '1 / 1', overflow: 'hidden' }}>
                  <Box
                    component="img"
                    src={product.image}
                    alt=""
                    loading="lazy"
                    sx={{
                      display: 'block',
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      mixBlendMode: 'multiply',
                      transform: `scale(${product.imageZoom ?? 1})`,
                      transition: 'transform .2s',
                    }}
                  />
                </Box>
              ) : (
                <ImagePlaceholder label="상품 이미지" sx={{ aspectRatio: '1 / 1' }} />
              )}
            </ButtonBase>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 1.5, flex: 1 }}>
              {/* 코드 + 납기 배지 */}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.5, flexWrap: 'wrap' }}>
                <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700 }}>{product.code}</Typography>
                <Box
                  component="span"
                  sx={{
                    px: 0.75,
                    py: 0.25,
                    borderRadius: 1,
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    ...getDeliveryBadgeSx(product.delivery),
                  }}
                >
                  {product.delivery}
                </Box>
              </Box>

              {/* 이름은 최대 2줄까지만 보여주고 넘치면 … 처리 */}
              <Typography
                sx={{
                  fontSize: '0.75rem',
                  color: 'text.secondary',
                  lineHeight: 1.4,
                  wordBreak: 'keep-all',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
                title={product.name}
              >
                <ProductName name={product.name} />
              </Typography>

              <InfoLine label="규격" value={product.size} />

              {/* 가격은 아래쪽에 붙여서 카드마다 같은 높이에 오게 함 */}
              <Typography sx={{ mt: 'auto', pt: 0.5, fontSize: '1rem', fontWeight: 700 }}>
                {product.price.toLocaleString()}
                <Box component="span" sx={{ fontSize: '0.8125rem', fontWeight: 500, ml: 0.25 }}>
                  원
                </Box>
              </Typography>

              <Box sx={{ display: 'flex', gap: 0.75 }}>
                <Button
                  variant="outlined"
                  color="inherit"
                  size="small"
                  startIcon={<ZoomInIcon />}
                  onClick={() => setQuickViewProduct(product)}
                  aria-label={`${product.code} 자세히보기`}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    height: 32,
                    px: 0.5,
                    fontSize: '0.75rem',
                    whiteSpace: 'nowrap',
                    borderColor: '#D5D8DD',
                    '& .MuiButton-startIcon': { mr: 0.25 },
                  }}
                >
                  자세히보기
                </Button>
                <IconButton
                  aria-label={`${product.code} 장바구니 담기`}
                  size="small"
                  onClick={() => addToCart(toCartProduct(product, brand))}
                  sx={{ width: 32, height: 32, flexShrink: 0, bgcolor: 'primary.main', color: '#fff', borderRadius: 1, '&:hover': { bgcolor: 'primary.dark' } }}
                >
                  <ShoppingCartOutlinedIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          </Box>
          ) : (
            // 빈 칸: 실제 상품이 모자라도 카드 크기가 늘어나지 않도록 채워 넣는 자리(2026-12-17 피드백)
            <Box
              key={`empty-${index}`}
              sx={{ border: `1px solid ${BORDER_COLOR}`, borderRadius: 2, bgcolor: '#FBFBFC', aspectRatio: '1 / 1.6' }}
            />
          ),
        )}
      </Box>

      <RelatedQuickView product={quickViewProduct} brand={brand} onClose={() => setQuickViewProduct(null)} />
    </Box>
  )
}

export default RelatedProductsCards
