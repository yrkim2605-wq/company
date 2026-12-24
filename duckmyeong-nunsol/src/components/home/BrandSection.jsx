import { Box, ButtonBase, Paper } from '@mui/material'
import { BRANDS } from '../../constants/siteData'

// 로고 이미지가 없는 브랜드는 텍스트로 표시 (brand.logoImage가 있으면 이미지 사용)
const BrandLogo = ({ brand, onSelectBrand, hidden }) => (
  <ButtonBase
    focusRipple
    onClick={() => onSelectBrand(brand.logo)}
    aria-label={`${brand.name} 상품 보기`}
    aria-hidden={hidden || undefined}
    tabIndex={hidden ? -1 : 0}
    sx={{
      flexShrink: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: 1,
      px: 2,
      borderRadius: 1,
      '&:hover .brand-card, &.Mui-focusVisible .brand-card': {
        borderColor: 'primary.main',
        color: 'primary.main',
        bgcolor: '#FFF4ED',
        boxShadow: '0 4px 12px rgba(242,106,27,0.15)',
        transform: 'translateY(-2px)',
      },
    }}
  >
    <Paper
      className="brand-card"
      variant="outlined"
      sx={{
        width: 168,
        height: 72,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: '1.125rem',
        border: 0,
        boxShadow: 'none',
        bgcolor: 'transparent',
        transition: 'all .2s',
      }}
    >
      {brand.logoImage ? (
        <Box
          component="img"
          // 벨트가 계속 옆으로 움직이는 애니메이션이라 'loading=lazy'를 쓰면 브라우저가 로고를
          // 화면 밖에 있는 것으로 오인해 로딩을 미뤄 두었다가 뒤늦게 튀어나오는 문제(2026-12-24
          // 피드백: 토니치 뒤가 끊겼다가 몇 초 뒤 미쓰도요가 나타남)가 있어 즉시 불러오게 함
          src={brand.logoImage}
          alt={brand.name}
          // 흰 배경이 호버 색 위에서 네모로 보이지 않게 multiply로 섞음
          sx={{ height: brand.logoHeight ?? 24, maxWidth: '75%', objectFit: 'contain', mixBlendMode: 'multiply' }}
        />
      ) : (
        brand.logo
      )}
    </Paper>
  </ButtonBase>
)

const BrandSection = ({ onSelectBrand }) => {
  return (
    <Box component="section" sx={{ pb: { xs: 5, md: 6 } }}>
      {/* 창 끝까지 꽉 차는 벨트 컨베이어처럼 로고가 끊김 없이 천천히 흘러감 — 2026-12-24 피드백.
          목록을 두 번 이어 붙여 절반(-50%)만큼 이동하면 이음새가 안 보이는 무한 루프가 됨.
          뒤쪽 절반은 화면 낭독기·키보드 포커스에서 숨겨서 같은 브랜드가 중복 안내되지 않게 함.
          넓은 화면(1540px~)에서는 우측에 떠 있는 고정 아이콘 메뉴(FloatingMenu, width 56~64px +
          margin)에 로고가 가려 잘려 보이는 문제(2026-12-24 피드백)가 있어, 그 폭만큼 오른쪽을 비움 */}
      <Box
        sx={{
          width: '100%',
          '@media (min-width:1540px)': { width: 'calc(100% - 110px)' },
          overflow: 'hidden',
          WebkitMaskImage: 'linear-gradient(to right, transparent, #000 64px, #000 calc(100% - 64px), transparent)',
          maskImage: 'linear-gradient(to right, transparent, #000 64px, #000 calc(100% - 64px), transparent)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            width: 'max-content',
            animation: 'brand-belt 36s linear infinite',
            '&:hover': { animationPlayState: 'paused' },
            '@keyframes brand-belt': {
              from: { transform: 'translateX(0)' },
              to: { transform: 'translateX(-50%)' },
            },
          }}
        >
          {BRANDS.map((brand) => (
            <BrandLogo key={brand.id} brand={brand} onSelectBrand={onSelectBrand} />
          ))}
          {BRANDS.map((brand) => (
            <BrandLogo key={`${brand.id}-dup`} brand={brand} onSelectBrand={onSelectBrand} hidden />
          ))}
        </Box>
      </Box>
    </Box>
  )
}

export default BrandSection
