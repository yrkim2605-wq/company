import { useMemo } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Box, ButtonBase, CircularProgress } from '@mui/material'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import SmallSelect, { PATH_SELECT_WIDTH } from '../components/common/SmallSelect'
import { MEGA_MENU_CATEGORIES, getLevel2Categories } from '../constants/megaMenu'
import useCategoryPage from '../hooks/useCategoryPage'
import { toDetailProduct } from '../utils/productDetail'
import { ProductDetail } from './ProductDetailPage'

const crumbSx = { fontSize: '0.8125rem', color: 'text.secondary', '&:hover': { color: 'primary.main' } }

// 상단 경로: HOME > 1차 > 2차 > 3차(선택창, 분류 목록 페이지와 같은 네모 칸 모양 — 2026-12-17 피드백)
//   1차·2차를 바꾸면 그 분류 페이지로 이동. '목록으로' 버튼은 2차 선택창과 기능이 겹쳐서 없애고,
//   그만큼 선택창들이 줄어들지 않게 공간을 확보함 (2026-12-17 피드백)
const DetailPath = ({ page, product, onHome }) => {
  const navigate = useNavigate()
  const level1 = MEGA_MENU_CATEGORIES.find((category) => category.sourceId === page.parentId)
  const level1Options = MEGA_MENU_CATEGORIES.filter((category) => getLevel2Categories(category.sourceId).length > 0).map((category) => ({
    value: category.sourceId,
    label: category.name,
  }))
  const siblings = getLevel2Categories(page.parentId)
  const level2Options = siblings.length > 0 ? siblings.map((item) => ({ value: item.id, label: item.name })) : [{ value: page.id, label: page.title }]
  const separator = <ChevronRightIcon sx={{ fontSize: 16, color: 'text.disabled' }} />

  const goLevel1 = (sourceId) => {
    const first = getLevel2Categories(sourceId)[0]
    if (first) navigate(`/category/${first.id}`)
  }

  return (
    <Box component="nav" aria-label="상품 분류 경로" sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
      <ButtonBase onClick={onHome} sx={{ ...crumbSx, fontWeight: 700, color: 'text.primary' }}>
        HOME
      </ButtonBase>
      {separator}
      <SmallSelect label="1차 분류" value={level1?.sourceId ?? ''} options={level1Options} onChange={(event) => goLevel1(event.target.value)} width={PATH_SELECT_WIDTH} />
      {separator}
      <SmallSelect label="2차 분류" value={page.id} options={level2Options} onChange={(event) => navigate(`/category/${event.target.value}`)} width={PATH_SELECT_WIDTH} />
      {product.subName && (
        <>
          {separator}
          <SmallSelect
            label="3차 분류"
            value={product.subName}
            options={[{ value: product.subName, label: product.subName }]}
            onChange={() => {}}
            width={PATH_SELECT_WIDTH}
          />
        </>
      )}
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
