import { useNavigate } from 'react-router-dom'
import { Box, ButtonBase, Container, Typography } from '@mui/material'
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
        // 칸을 꽉 채우던 1fr 대신 고정 폭을 쓰고 justifyContent로 가운데 모아서, 동그라미끼리
        // 너무 멀어지지 않게 함 (2026-12-21 피드백: 간격이 너무 넓고 동그라미가 작아 보임.
        // 배너를 낮춘 만큼 동그라미도 한 번 더 키움)
        gridTemplateColumns: { xs: 'repeat(4, 92px)', md: 'repeat(8, 128px)' },
        justifyContent: 'center',
        columnGap: { xs: 1.5, md: 2.5 },
        rowGap: { xs: 2, md: 2 },
      }}
    >
      {CATEGORIES.map((category) => {
        const isSelected = selectedId === category.id
        return (
          <ButtonBase
            key={category.id}
            type="button"
            aria-current={isSelected ? 'page' : undefined}
            onClick={() => open(category)}
            sx={{
              font: 'inherit',
              color: 'inherit',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: { xs: 1, md: 0.75 },
              py: { xs: 1, md: 0.5 },
              borderRadius: 2,
              cursor: 'pointer',
              '&:hover .category-circle, &:focus-visible .category-circle': {
                borderColor: 'primary.main',
                bgcolor: '#FFF4ED',
                boxShadow: '0 4px 12px rgba(242,106,27,0.2)',
                transform: 'translateY(-2px)',
              },
              '&:hover img, &:focus-visible img': { transform: 'scale(1.08)' },
              '&:hover .category-label, &:focus-visible .category-label': { color: 'primary.main' },
              '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
            }}
          >
            {/* 동그라미 안에 그림: 글자 라벨이 따로 있어서 그림은 장식용(alt 빈 값) */}
            <Box
              className="category-circle"
              sx={{
                width: { xs: 80, md: 112 },
                height: { xs: 80, md: 112 },
                borderRadius: '50%',
                border: '1px solid',
                borderColor: isSelected ? 'primary.main' : '#E5E7EB',
                bgcolor: isSelected ? '#FFF4ED' : '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'border-color .2s, background-color .2s, box-shadow .2s, transform .2s',
              }}
            >
              <Box
                component="img"
                src={category.image}
                alt=""
                sx={{
                  // 2026-12-24 피드백: 동그라미 안 제품 이미지를 25% 키움
                  width: { xs: 65, md: 88 },
                  height: { xs: 65, md: 88 },
                  objectFit: 'contain',
                  mixBlendMode: 'multiply',
                  transition: 'transform .2s',
                }}
              />
            </Box>
            <Typography
              variant="body2"
              className="category-label"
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
                transition: 'color .2s',
              }}
            >
              {category.name}
            </Typography>
          </ButtonBase>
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
