import { useNavigate } from 'react-router-dom'
import { Box, Container, Paper, Typography } from '@mui/material'
import { CATEGORIES } from '../../constants/siteData'

// 헤더 바로 아래, 히어로 위에 놓이는 카테고리 카드 (기존 덕명눈솔 쇼핑몰의 8개 분류, 같은 순서)
// 누르면 그 1차 분류 페이지(#/categories/{listId}: 2차 분류 목록)로 이동
// listId가 없는 분류만 예전처럼 onSelect(홈 상품 목록 필터)를 씀
// compact: 상세 페이지처럼 다른 칸 안에 넣을 때 (크기는 그대로, Container로 감싸지 않아서 바깥에서 폭을 정함)
const CategoryCards = ({ selectedId, onSelect, compact = false }) => {
  const navigate = useNavigate()
  const open = (category) => {
    if (category.listId) navigate(`/categories/${category.listId}`)
    else onSelect?.(category.id)
  }

  const nav = (
    <Box
      component="nav"
      aria-label="상품 분류"
      sx={{
        display: 'grid',
        // minmax(0, 1fr): 긴 이름(외측마이크로미터)이 칸을 밀어 넓히지 않도록 모든 칸 너비를 같게
        gridTemplateColumns: { xs: 'repeat(4, minmax(0, 1fr))', md: 'repeat(8, minmax(0, 1fr))' },
        gap: { xs: 1, md: 1.5 },
      }}
    >
      {CATEGORIES.map((category) => {
        const isSelected = selectedId === category.id
        return (
          <Paper
            key={category.id}
            component="button"
            type="button"
            variant="outlined"
            aria-current={isSelected ? 'page' : undefined}
            onClick={() => open(category)}
            sx={{
              font: 'inherit',
              color: 'inherit',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: { xs: 1, md: 0.5 },
              px: 0.5,
              py: { xs: 1.5, md: 1 },
              borderRadius: 2,
              borderColor: isSelected ? 'primary.main' : undefined,
              bgcolor: isSelected ? '#FFF4ED' : undefined,
              cursor: 'pointer',
              transition: 'border-color .2s, background-color .2s, box-shadow .2s, transform .2s',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: '#FFF4ED',
                boxShadow: '0 4px 12px rgba(242,106,27,0.15)',
                transform: 'translateY(-2px)',
              },
              '&:hover img, &:focus-visible img': { transform: 'scale(1.08)' },
              '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
            }}
          >
            {/* 글자 라벨이 있어서 그림은 장식용(alt 빈 값): 스크린리더가 같은 이름을 두 번 읽지 않게 */}
            <Box
              component="img"
              src={category.image}
              alt=""
              sx={{
                width: 56,
                height: 56,
                objectFit: 'contain',
                mixBlendMode: 'multiply',
                transition: 'transform .2s',
              }}
            />
            <Typography
              variant="body2"
              sx={{
                fontWeight: isSelected ? 700 : 500,
                color: isSelected ? 'primary.dark' : 'text.primary',
                textAlign: 'center',
                wordBreak: 'keep-all',
                overflowWrap: 'anywhere', // 칸보다 긴 한 단어는 글자 단위로 줄바꿈
                lineHeight: 1.4,
                minHeight: { xs: '2.8em', md: '1.4em' },
                display: 'flex',
                alignItems: 'center',
                fontSize: { xs: '0.75rem', md: '0.8125rem' },
              }}
            >
              {category.name}
            </Typography>
          </Paper>
        )
      })}
    </Box>
  )

  if (compact) return nav

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 2, md: 2 }, pb: { xs: 2, md: 2 } }}>
      {nav}
    </Container>
  )
}

export default CategoryCards
