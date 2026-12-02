import { useState } from 'react'
import { Box, Button, ButtonBase, IconButton } from '@mui/material'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import ZoomInIcon from '@mui/icons-material/ZoomIn'
import ImagePlaceholder from '../common/ImagePlaceholder'
import RelatedQuickView from './RelatedQuickView'
import useShop from '../../hooks/useShop'
import { toCartProduct } from '../../utils/relatedProduct'

const BORDER = '1px solid #E5E7EB'
const LABEL_BG = '#F7F8FA'

const cellSx = {
  border: BORDER,
  px: 1,
  py: 0.75,
  fontSize: '0.8125rem',
  textAlign: 'center',
  wordBreak: 'keep-all',
}

const headerCellSx = { ...cellSx, bgcolor: LABEL_BG, fontWeight: 700 }

// imageZoom은 정사각형 칸 기준 배율. 표의 사진 칸은 가로로 긴 4:3이라 정사각형 사진이 3/4 크기로 줄어듦
// → 그만큼(4/3배) 더 키워서 정사각형 칸에서와 같은 크기로 보이게 함
const THUMB_RATIO = 4 / 3
const getThumbZoom = (product) => (product.imageZoom ?? 1) * THUMB_RATIO

// 상세 페이지 아래쪽의 관련 상품 비교표 (상품이 세로줄, 항목이 가로줄)
// 맨 아래 '구매' 줄: 자세히보기(사진을 눌러도 열림) / 장바구니 아이콘(1개 바로 담기)
// 좁은 화면에서는 표 안에서만 가로로 밀어서 볼 수 있음
const RelatedProducts = ({ products, brand }) => {
  const { addToCart } = useShop()
  const [quickViewProduct, setQuickViewProduct] = useState(null)

  const rows = [
    { label: '코드', render: (product) => product.code },
    { label: '납기', render: (product) => product.delivery },
    { label: '규격', render: (product) => product.size },
    { label: '가격', render: (product) => `${product.price.toLocaleString()}원` },
  ]

  return (
    // 화면에 제목은 없지만 스크린리더에는 영역 이름을 알려줌
    <Box component="section" aria-label="관련 상품">
      <Box sx={{ overflowX: 'auto' }}>
        <Box component="table" sx={{ width: '100%', minWidth: 720, borderCollapse: 'collapse', tableLayout: 'fixed' }}>
          <colgroup>
            <col style={{ width: 64 }} />
          </colgroup>
          <thead>
            <tr>
              <Box component="td" sx={{ ...cellSx, border: 'none' }} />
              {products.map((product) => (
                <Box component="th" scope="col" key={product.id} sx={headerCellSx}>
                  {product.name}
                </Box>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <Box component="th" scope="row" sx={headerCellSx}>
                관련
                <br />
                상품
              </Box>
              {products.map((product) => (
                <Box component="td" key={product.id} sx={{ ...cellSx, p: 1 }}>
                  {/* 사진을 눌러도 자세히보기 창이 열림 */}
                  <ButtonBase
                    aria-label={`${product.code} 자세히보기`}
                    onClick={() => setQuickViewProduct(product)}
                    sx={{
                      display: 'block',
                      width: '100%',
                      borderRadius: 1,
                      '& img': { transition: 'transform .2s' },
                      '&:hover img, &:focus-visible img': { transform: `scale(${getThumbZoom(product) * 1.08})` },
                      '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
                    }}
                  >
                    {product.image ? (
                      // 여백이 넓은 사진을 확대해서 보여줌 (칸 밖으로 나간 부분은 잘라냄)
                      <Box sx={{ aspectRatio: '4 / 3', overflow: 'hidden' }}>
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
                            transform: `scale(${getThumbZoom(product)})`,
                          }}
                        />
                      </Box>
                    ) : (
                      <ImagePlaceholder label="상품 이미지" sx={{ aspectRatio: '4 / 3', borderRadius: 1 }} />
                    )}
                  </ButtonBase>
                </Box>
              ))}
            </tr>
            {rows.map((row) => (
              <tr key={row.label}>
                <Box component="th" scope="row" sx={headerCellSx}>
                  {row.label}
                </Box>
                {products.map((product) => (
                  <Box component="td" key={product.id} sx={cellSx}>
                    {row.render(product)}
                  </Box>
                ))}
              </tr>
            ))}
            <tr>
              <Box component="th" scope="row" sx={headerCellSx}>
                구매
              </Box>
              {products.map((product) => (
                <Box component="td" key={product.id} sx={{ ...cellSx, py: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75 }}>
                    <Button
                      variant="outlined"
                      color="inherit"
                      size="small"
                      startIcon={<ZoomInIcon />}
                      onClick={() => setQuickViewProduct(product)}
                      aria-label={`${product.code} 자세히보기`}
                      sx={{ height: 32, px: 1, fontSize: '0.75rem', whiteSpace: 'nowrap', borderColor: '#D5D8DD', '& .MuiButton-startIcon': { mr: 0.25 } }}
                    >
                      자세히보기
                    </Button>
                    <IconButton
                      aria-label={`${product.code} 장바구니 담기`}
                      size="small"
                      onClick={() => addToCart(toCartProduct(product, brand))}
                      sx={{ width: 32, height: 32, bgcolor: 'primary.main', color: '#fff', borderRadius: 1, '&:hover': { bgcolor: 'primary.dark' } }}
                    >
                      <ShoppingCartOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              ))}
            </tr>
          </tbody>
        </Box>
      </Box>
      <RelatedQuickView product={quickViewProduct} brand={brand} onClose={() => setQuickViewProduct(null)} />
    </Box>
  )
}

export default RelatedProducts
