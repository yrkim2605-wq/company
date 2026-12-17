import { useState } from 'react'
import { Box, Button, ButtonBase, IconButton } from '@mui/material'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import ZoomInIcon from '@mui/icons-material/ZoomIn'
import ImagePlaceholder from '../common/ImagePlaceholder'
import ProductName from '../common/ProductName'
import RelatedQuickView from './RelatedQuickView'
import useShop from '../../hooks/useShop'
import { toCartProduct } from '../../utils/relatedProduct'

// 관련상품2(카드형)와 같은 부드러운 회색 테두리
const BORDER = '1px solid #E8EAED'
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

// 왼쪽 항목 이름 칸: 회색 글씨로 값보다 덜 눈에 띄게
const labelCellSx = {
  ...headerCellSx,
  color: 'text.secondary',
  fontSize: '0.75rem',
  fontWeight: 600,
}

// 상품명 칸: 최대 2줄까지만 보여주고 넘치면 … 처리 (마우스를 올리면 전체 이름이 보임)
const nameClampSx = {
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  lineHeight: 1.4,
}

// 납기 배지: '즉시납품'은 초록색으로 눈에 띄게, 나머지(예: 90일납품)는 회색
const getDeliveryBadgeSx = (delivery) =>
  delivery === '즉시납품'
    ? { bgcolor: '#E8F5EC', color: '#1E7B3C' }
    : { bgcolor: '#F1F3F5', color: '#666' }

const DeliveryBadge = ({ delivery }) => (
  <Box
    component="span"
    sx={{
      display: 'inline-block',
      px: 0.75,
      py: 0,
      lineHeight: 1.6,
      borderRadius: 1,
      fontSize: '0.75rem',
      fontWeight: 600,
      whiteSpace: 'nowrap',
      ...getDeliveryBadgeSx(delivery),
    }}
  >
    {delivery}
  </Box>
)

// 가격: 숫자는 굵고 크게, '원'은 작게
const Price = ({ price }) => (
  <Box component="span" sx={{ fontSize: '0.9375rem', fontWeight: 700, lineHeight: 1.3, color: 'text.primary' }}>
    {price.toLocaleString()}
    <Box component="span" sx={{ fontSize: '0.75rem', fontWeight: 500, ml: 0.25 }}>
      원
    </Box>
  </Box>
)

// 왼쪽 항목 이름 칸
const RowLabel = ({ children }) => (
  <Box component="th" scope="row" sx={labelCellSx}>
    {children}
  </Box>
)

// imageZoom은 정사각형 칸 기준 배율. 표의 사진 칸은 가로로 긴 4:3이라 정사각형 사진이 3/4 크기로 줄어듦
// → 그만큼(4/3배) 더 키워서 정사각형 칸에서와 같은 크기로 보이게 함
const THUMB_RATIO = 4 / 3
const getThumbZoom = (product) => (product.imageZoom ?? 1) * THUMB_RATIO

// 빈 칸(products 배열의 null): 실제 상품이 모자라도 칸 너비가 늘어나지 않도록 채워 넣는 자리
// (2026-12-17 피드백) — 내용 없이 배경만 살짝 다르게 보여줌
const EMPTY_CELL_SX = { ...cellSx, bgcolor: '#FBFBFC' }

// [관련상품1] 표형 — 상세 페이지 아래쪽의 관련 상품 비교표 (상품이 세로줄, 항목이 가로줄)
// 맨 아래 '구매' 줄: 자세히보기(사진을 눌러도 열림) / 장바구니 아이콘(1개 바로 담기)
// 좁은 화면에서는 표 안에서만 가로로 밀어서 볼 수 있음
// products: null이 섞여 있을 수 있음(빈 칸, RelatedProducts 참고)
const RelatedProductsTable = ({ products, brand }) => {
  const { addToCart } = useShop()
  const [quickViewProduct, setQuickViewProduct] = useState(null)

  const rows = [
    { label: '코드', render: (product) => <Box component="span" sx={{ fontWeight: 700 }}>{product.code}</Box> },
    { label: '납기', render: (product) => <DeliveryBadge delivery={product.delivery} /> },
    { label: '규격', render: (product) => product.size },
    { label: '가격', render: (product) => <Price price={product.price} /> },
  ]

  return (
    // 화면에 제목은 없지만 스크린리더에는 영역 이름을 알려줌
    <Box component="section" aria-label="관련 상품">
      <Box sx={{ overflowX: 'auto' }}>
        <Box
          component="table"
          sx={{
            width: '100%',
            minWidth: 720,
            borderCollapse: 'collapse',
            tableLayout: 'fixed',
            // 마우스를 올린 줄을 살짝 밝게 표시해서 어느 줄을 보고 있는지 알기 쉽게 함
            '& tbody tr:hover td': { bgcolor: '#FCFCFD' },
          }}
        >
          <colgroup>
            <col style={{ width: 64 }} />
          </colgroup>
          <thead>
            <tr>
              <Box component="td" sx={{ ...cellSx, border: 'none' }} />
              {products.map((product, index) =>
                product ? (
                  <Box component="th" scope="col" key={product.id} sx={{ ...headerCellSx, fontWeight: 600 }} title={product.name}>
                    <Box sx={nameClampSx}><ProductName name={product.name} /></Box>
                  </Box>
                ) : (
                  <Box component="th" scope="col" key={`empty-${index}`} sx={EMPTY_CELL_SX} />
                ),
              )}
            </tr>
          </thead>
          <tbody>
            <tr>
              <RowLabel>
                관련
                <br />
                상품
              </RowLabel>
              {products.map((product, index) =>
                product ? (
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
                        <Box sx={{ aspectRatio: '4 / 3', overflow: 'hidden', borderRadius: 1 }}>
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
                ) : (
                  <Box component="td" key={`empty-${index}`} sx={{ ...EMPTY_CELL_SX, p: 1 }} />
                ),
              )}
            </tr>
            {rows.map((row) => (
              <tr key={row.label}>
                <RowLabel>{row.label}</RowLabel>
                {products.map((product, index) =>
                  product ? (
                    <Box component="td" key={product.id} sx={cellSx}>
                      {row.render(product)}
                    </Box>
                  ) : (
                    <Box component="td" key={`empty-${index}`} sx={EMPTY_CELL_SX} />
                  ),
                )}
              </tr>
            ))}
            <tr>
              <RowLabel>구매</RowLabel>
              {products.map((product, index) =>
                product ? (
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
                ) : (
                  <Box component="td" key={`empty-${index}`} sx={{ ...EMPTY_CELL_SX, py: 1 }} />
                ),
              )}
            </tr>
          </tbody>
        </Box>
      </Box>
      <RelatedQuickView product={quickViewProduct} brand={brand} onClose={() => setQuickViewProduct(null)} />
    </Box>
  )
}

export default RelatedProductsTable
