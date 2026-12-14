import { Box, Button, Card, CardActionArea, IconButton, Typography } from '@mui/material'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import { useNavigate } from 'react-router-dom'
import useShop from '../../hooks/useShop'
import ImagePlaceholder from '../common/ImagePlaceholder'
import ProductName from '../common/ProductName'

// 배지 색상: BEST = 주황, NEW = 진한 노랑, 재고문의 = 회색 (글자는 모두 흰색). 그 외 태그는 주황
const BADGE_STYLES = {
  BEST: { bgcolor: 'primary.main', color: '#fff' },
  NEW: { bgcolor: '#F5B301', color: '#fff' },
  재고문의: { bgcolor: '#9CA3AF', color: '#fff' },
}

const Badges = ({ badges }) => (
  <Box sx={{ display: 'flex', gap: 0.5, minHeight: 20 }}>
    {badges.map((badge) => (
      <Box
        key={badge}
        // 칸 높이를 고정하고 flex로 글자를 위아래·좌우 가운데에 둠 (lineHeight: 1 + 위아래 여백은 글꼴 때문에 글자가 한쪽으로 쏠림)
        sx={{
          ...(BADGE_STYLES[badge] ?? BADGE_STYLES.BEST),
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 20,
          px: 0.75,
          pb: '1px', // 영문 대문자가 글꼴 특성상 살짝 아래로 내려가 보여서 보정
          borderRadius: 0.75,
          fontSize: '0.6875rem',
          fontWeight: 700,
          lineHeight: 1,
        }}
      >
        {badge}
      </Box>
    ))}
  </Box>
)

// 기존 쇼핑몰 사진은 대부분 정사각형에 위아래 흰 여백이 넓지만, 인디게이터·높이게이지처럼
// 세로로 긴 제품은 사진 속 여백이 적어서 cover로 가로로 긴 칸에 채우면 제품 위아래가 잘림.
// contain + 확대로 바꿔서 어떤 비율의 사진이든 잘리지 않고 다 보이게 함
const IMAGE_ZOOM = 1.2

const ProductImage = ({ product }) =>
  product.image ? (
    <Box sx={{ width: '100%', height: '100%', overflow: 'hidden' }}>
      <Box
        component="img"
        src={product.image}
        alt={product.name}
        loading="lazy"
        sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${IMAGE_ZOOM})` }}
      />
    </Box>
  ) : (
    <ImagePlaceholder label="상품 이미지" sx={{ height: '100%', borderRadius: 1 }} />
  )

// 3차 카테고리 상품 카드. view: 'grid'(바둑판) / 'list'(한 줄 목록)
const ListProductCard = ({ product, view = 'grid' }) => {
  const { addToCart, addToQuote, notify } = useShop()
  const navigate = useNavigate()
  const isList = view === 'list'
  const isQuoteOnly = product.price === null
  const brandName = product.brand === 'mitutoyo' ? 'Mitutoyo' : product.brand
  const cartProduct = { id: product.id, name: product.name, brand: brandName, price: product.price, image: product.image }

  // 가격문의 상품: 장바구니 대신 견적 목록에 담고, 바로 견적서로 갈 수 있게 알림에 버튼을 붙임
  const handleAddToQuote = () => {
    addToQuote(cartProduct)
    notify('견적 목록에 담았어요', 'success', { label: '견적서 보기', onClick: () => navigate('/quote') })
  }

  // 상세 페이지가 있는 상품만 눌러서 이동
  const openDetail = product.detailPath ? () => navigate(product.detailPath) : undefined

  const info = (
    <>
      <Typography component="h3" sx={{ fontSize: '0.9375rem', fontWeight: 700, lineHeight: 1.4, wordBreak: 'keep-all' }}>
        <ProductName name={product.name} />
      </Typography>
      {product.code && <Typography sx={{ mt: 0.25, fontSize: '0.9375rem', fontWeight: 700, color: 'primary.main' }}>[{product.code}]</Typography>}
      <Box component="dl" sx={{ m: 0, mt: 1.5, display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 1.25, rowGap: 0.5, fontSize: '0.75rem' }}>
        {product.specs.map((spec) => (
          <Box key={spec.label} sx={{ display: 'contents' }}>
            <Box component="dt" sx={{ color: 'text.secondary' }}>
              {spec.label}
            </Box>
            <Box component="dd" sx={{ m: 0, fontWeight: 500 }}>
              {spec.value}
            </Box>
          </Box>
        ))}
      </Box>
    </>
  )

  return (
    <Card
      variant="outlined"
      sx={{
        position: 'relative',
        height: '100%',
        display: 'flex',
        flexDirection: isList ? 'row' : 'column',
        alignItems: isList ? 'center' : 'stretch',
        borderRadius: 2,
        transition: 'box-shadow .2s, border-color .2s',
        '&:hover': { boxShadow: 4, borderColor: 'primary.main' },
      }}
    >
      <CardActionArea
        component={openDetail ? 'button' : 'div'}
        disabled={!openDetail}
        onClick={openDetail}
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: isList ? 'row' : 'column',
          alignItems: 'stretch',
          gap: isList ? 2.5 : 0,
          p: 1.5,
          pb: isList ? 1.5 : 7,
          '&.Mui-disabled': { opacity: 1 },
        }}
      >
        <Box sx={{ position: 'relative', flexShrink: 0, width: isList ? 160 : '100%' }}>
          <Box sx={{ position: 'absolute', top: 0, left: 0, zIndex: 1 }}>
            <Badges badges={product.badges} />
          </Box>
          <Box sx={{ aspectRatio: isList ? '4 / 3' : '16 / 10', pt: isList ? 0 : 3 }}>
            <ProductImage product={product} />
          </Box>
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, pt: isList ? 0 : 1.5, px: 0.5, alignSelf: isList ? 'center' : 'stretch', textAlign: 'left' }}>
          {info}
        </Box>
      </CardActionArea>

      {/* 가격 + 장바구니 (바둑판: 카드 맨 아래 / 목록: 오른쪽) */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          px: 2,
          ...(isList ? { flexShrink: 0 } : { position: 'absolute', left: 0, right: 0, bottom: 12 }),
        }}
      >
        <Typography sx={{ color: 'primary.main', fontWeight: 700, fontSize: '1.0625rem', whiteSpace: 'nowrap' }}>
          {isQuoteOnly ? '가격문의' : `₩ ${product.price.toLocaleString()}원`}
        </Typography>
        {isQuoteOnly ? (
          <Button variant="outlined" size="small" onClick={handleAddToQuote} sx={{ flexShrink: 0, borderColor: 'primary.light', fontWeight: 700, whiteSpace: 'nowrap' }}>
            견적 요청
          </Button>
        ) : (
          <IconButton
            aria-label={`${product.name} 장바구니 담기`}
            onClick={() => addToCart(cartProduct)}
            sx={{ border: '1px solid', borderColor: 'primary.light', borderRadius: 1, color: 'primary.main', '&:hover': { bgcolor: '#FFF4ED' } }}
          >
            <ShoppingCartOutlinedIcon fontSize="small" />
          </IconButton>
        )}
      </Box>
    </Card>
  )
}

export default ListProductCard
