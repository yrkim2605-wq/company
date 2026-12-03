import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Box, ButtonBase, Container, Typography } from '@mui/material'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import CategoryCards from '../components/home/CategoryCards'
import CategoryThumb from '../components/common/CategoryThumb'
import { MEGA_MENU_CATEGORIES, getLevel2Categories } from '../constants/megaMenu'
import { COMPANY_INFO } from '../constants/siteData'
import usePageTitle from '../hooks/usePageTitle'

const THUMB_WIDTH = 132 // 2차 분류 사진 너비 (높이는 비율에 맞춰 약 51px)

// 2차 분류 카드 1장: 사진 + 이름 + 상품 수 (누르면 그 2차 분류 페이지로)
const Level2Card = ({ item, onSelect }) => (
  <ButtonBase
    onClick={onSelect}
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
      gap: 2,
      width: '100%',
      minHeight: 84,
      px: 2,
      py: 1.5,
      border: '1px solid #E5E7EB',
      borderRadius: 2,
      bgcolor: '#fff',
      textAlign: 'left',
      transition: 'border-color .15s, background-color .15s, box-shadow .15s',
      '& .item-name': { transition: 'color .15s' },
      '&:hover, &:focus-visible': {
        borderColor: 'primary.main',
        bgcolor: '#FFF9F5',
        boxShadow: '0 4px 12px rgba(242,106,27,0.12)',
        '& .item-name': { color: 'primary.main' },
      },
    }}
  >
    <CategoryThumb src={item.image} width={THUMB_WIDTH} />
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography className="item-name" sx={{ fontSize: '0.9375rem', fontWeight: 700, lineHeight: 1.4, wordBreak: 'keep-all' }}>
        {item.name}
      </Typography>
      <Typography sx={{ mt: 0.25, fontSize: '0.75rem', color: 'text.secondary' }}>
        {item.productCount > 0 ? `상품 ${item.productCount.toLocaleString()}개` : '상품 준비 중'}
      </Typography>
    </Box>
    <ChevronRightIcon sx={{ color: 'text.disabled', flexShrink: 0 }} />
  </ButtonBase>
)

// 1차 분류 페이지: 그 아래 2차 분류 목록. 주소: #/categories/{1차 분류 번호}
// 홈 화면·상세 페이지 위쪽의 분류 카드를 누르면 여기로 옴
const CategoryGroupPage = ({ onHome }) => {
  const { sourceId } = useParams()
  const navigate = useNavigate()
  const level1 = MEGA_MENU_CATEGORIES.find((category) => category.sourceId === sourceId)
  usePageTitle(`${level1?.name ?? '분류'} | DMNS 덕명눈솔`)

  if (!level1) return <Navigate to="/" replace />
  const level2List = getLevel2Categories(sourceId)

  const goHome = () => {
    onHome()
    navigate('/')
  }

  return (
    <>
      <CategoryCards selectedId={level1.categoryId} />
      <Container maxWidth="lg" sx={{ pt: { xs: 1, md: 2 }, pb: { xs: 6, md: 10 } }}>
        {/* 경로: HOME > 1차 분류 */}
        <Box component="nav" aria-label="상품 분류 경로" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <ButtonBase onClick={goHome} sx={{ fontSize: '0.8125rem', fontWeight: 700 }}>
            HOME
          </ButtonBase>
          <ChevronRightIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
          <Box component="span" sx={{ fontSize: '0.8125rem', fontWeight: 700 }}>
            {level1.name}
          </Box>
        </Box>

        {/* 제목: 주황 세로 바 + 1차 분류 이름 + 세부 분류 수 */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: { xs: 2.5, md: 3 }, pb: 2, mb: 3, borderBottom: '1px solid #EEF0F2' }}>
          <Box component="span" sx={{ width: 6, height: 26, bgcolor: 'primary.main', flexShrink: 0 }} />
          <Typography variant="h2" component="h1" sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' } }}>
            {level1.name}
          </Typography>
          {level2List.length > 0 && <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>세부 분류 {level2List.length}개</Typography>}
        </Box>

        {level2List.length > 0 ? (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: { xs: 1.5, md: 2 } }}>
            {level2List.map((item) => (
              <Level2Card key={item.id} item={item} onSelect={() => navigate(`/category/${item.id}`)} />
            ))}
          </Box>
        ) : (
          <Box sx={{ py: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, color: 'text.secondary', border: '1px solid #E5E7EB', borderRadius: 2 }}>
            <Inventory2OutlinedIcon sx={{ color: 'primary.main' }} />
            <Typography sx={{ fontWeight: 700, color: 'text.primary' }}>세부 분류를 준비하고 있어요</Typography>
            <Typography sx={{ fontSize: '0.875rem' }}>궁금한 상품은 대표전화 {COMPANY_INFO.tel}로 문의해 주세요.</Typography>
          </Box>
        )}
      </Container>
    </>
  )
}

export default CategoryGroupPage
