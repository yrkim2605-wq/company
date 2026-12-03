import { useMemo } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Box, Button, ButtonBase, CircularProgress } from '@mui/material'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ListIcon from '@mui/icons-material/FormatListBulleted'
import { MEGA_MENU_CATEGORIES } from '../constants/megaMenu'
import useCategoryPage from '../hooks/useCategoryPage'
import { toDetailProduct } from '../utils/productDetail'
import { ProductDetail } from './ProductDetailPage'

const crumbSx = { fontSize: '0.8125rem', color: 'text.secondary', '&:hover': { color: 'primary.main' } }

// 상단 경로: HOME > 1차 > 2차(누르면 목록) > 3차  +  오른쪽 '목록으로' 버튼
const DetailPath = ({ page, product, onHome }) => {
  const navigate = useNavigate()
  const level1 = MEGA_MENU_CATEGORIES.find((category) => category.sourceId === page.parentId)
  const separator = <ChevronRightIcon sx={{ fontSize: 16, color: 'text.disabled' }} />

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
      <Box component="nav" aria-label="상품 분류 경로" sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
        <ButtonBase onClick={onHome} sx={{ ...crumbSx, fontWeight: 700, color: 'text.primary' }}>
          HOME
        </ButtonBase>
        {level1 && (
          <>
            {separator}
            <Box component="span" sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
              {level1.name}
            </Box>
          </>
        )}
        {separator}
        <ButtonBase onClick={() => navigate(product.listPath)} sx={crumbSx}>
          {product.listTitle}
        </ButtonBase>
        {product.subName && (
          <>
            {separator}
            <Box component="span" sx={{ fontSize: '0.8125rem', fontWeight: 700, color: 'text.primary' }}>
              {product.subName}
            </Box>
          </>
        )}
      </Box>
      <Button size="small" variant="outlined" color="inherit" startIcon={<ListIcon />} onClick={() => navigate(product.listPath)} sx={{ borderColor: '#D1D5DB' }}>
        목록으로
      </Button>
    </Box>
  )
}

// 분류 페이지 상품의 상세 페이지. 주소: #/category/{2차 분류 번호}/{상품 번호}
// 분류 데이터에서 상품을 찾아 기존 상세 화면(ProductDetail)으로 보여줌. 없는 상품이면 그 분류 목록으로
const CategoryProductPage = ({ onSelectCategory, onHome }) => {
  const { listId, itemId } = useParams()
  const navigate = useNavigate()
  const { status, page } = useCategoryPage(listId)

  const product = useMemo(() => {
    const found = page?.products.find((item) => item.id === itemId)
    return found ? toDetailProduct(page, found) : null
  }, [page, itemId])

  if (status === 'notFound') return <Navigate to="/" replace />
  if (status === 'loading' || status === 'error') {
    return (
      <Box sx={{ py: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, color: 'text.secondary', fontSize: '0.875rem' }}>
        {status === 'loading' ? <CircularProgress size={28} /> : null}
        {status === 'loading' ? '상품 정보를 불러오고 있어요' : '상품 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'}
      </Box>
    )
  }
  if (!product) return <Navigate to={`/category/${listId}`} replace />

  // 위쪽 카테고리 카드에서 이 상품의 1차 분류를 선택된 상태로
  const categoryId = MEGA_MENU_CATEGORIES.find((category) => category.sourceId === page.parentId)?.categoryId
  const goHome = () => {
    onHome()
    navigate('/')
  }

  // key: 다른 상품으로 바뀌면 수량 등 상태를 처음부터 다시 시작
  return (
    <ProductDetail
      key={product.id}
      product={{ ...product, categoryId }}
      onSelectCategory={onSelectCategory}
      pathNav={<DetailPath page={page} product={product} onHome={goHome} />}
    />
  )
}

export default CategoryProductPage
