import { Box, ButtonBase, Link } from '@mui/material'
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined'
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined'
import kakaoTalkIcon from '../../assets/brand/kakaotalk.webp'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { COMPANY_INFO, KAKAO_CHANNEL_URL } from '../../constants/siteData'
import useShop from '../../hooks/useShop'

const KAKAO_YELLOW = '#FEE500'
const KAKAO_BROWN = '#3A1D1D'

const toTelHref = (number) => `tel:${number.replace(/-/g, '')}`

const numberSx = { display: 'block', fontSize: '1rem', fontWeight: 700, color: 'text.primary', whiteSpace: 'nowrap' }

// 지역 전화번호와 그 팩스 번호를 나란히 묶어 보여줄 짝(각 지사의 전화·팩스 쌍) — 사장님 요청(2026-12-29)으로
// 번호만 나열하던 것을 전화·팩스가 한눈에 짝지어 보이는 표 모양으로 바꿈
const PHONE_FAX_PAIRS = [
  { tel: COMPANY_INFO.officeTel, fax: COMPANY_INFO.fax },
  { tel: COMPANY_INFO.officeTel2, fax: COMPANY_INFO.fax2 },
]

// 헤더 검색창 오른쪽: 대표전화·팩스 안내 상자 (전화번호는 누르면 바로 전화 연결)
// 대표전화(1644-9879)를 왼쪽에 두고, 그 오른쪽에 지역 전화·팩스 두 줄을 세로로 쌓아서
// 대표전화가 왼쪽 위, 나머지 두 줄이 오른쪽 아래로 계단처럼 보이게 함 — 사장님 요청(2026-12-29)
export const ContactBox = ({ sx }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      px: 1.5,
      py: 0.75,
      flexShrink: 0,
      borderRadius: 2,
      ...sx,
    }}
  >
    <Box sx={{ lineHeight: 1.3 }}>
      <Box sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>대표전화</Box>
      <Link href={toTelHref(COMPANY_INFO.tel)} underline="hover" aria-label={`대표전화 ${COMPANY_INFO.tel} 전화하기`} sx={numberSx}>
        {COMPANY_INFO.tel}
      </Link>
    </Box>
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, ml: '20px' }}>
      {PHONE_FAX_PAIRS.map(({ tel, fax }) => (
          <Box
            key={tel}
            sx={{
              display: 'grid',
              gridTemplateColumns: '150px 150px',
              borderRadius: 1.5,
              overflow: 'hidden',
              '& > *': {
                display: 'flex',
                alignItems: 'center',
                gap: 0.625,
                px: 1,
                py: 0.5,
                fontSize: '0.8125rem',
                whiteSpace: 'nowrap',
                transition: 'background-color .15s',
              },
              '& a:hover': { bgcolor: 'action.selected' },
            }}
          >
            <Link
              href={toTelHref(tel)}
              underline="none"
              aria-label={`전화 ${tel} 전화하기`}
              sx={{ fontSize: '0.8125rem', fontWeight: 500, color: 'text.primary' }}
            >
              <PhoneOutlinedIcon sx={{ fontSize: 16, color: 'primary.main' }} />
              {tel}
            </Link>
            <Box component="span" sx={{ fontSize: '0.8125rem', fontWeight: 500, color: 'text.primary' }}>
              <PrintOutlinedIcon sx={{ fontSize: 16, color: 'primary.main' }} />
              {fax}
            </Box>
          </Box>
        ))}
    </Box>
  </Box>
)

// 카카오톡 채널 상담 버튼 (카카오 대표 색상)
// KAKAO_CHANNEL_URL이 있으면 새 창으로 채널 상담을 열고, 없으면 준비 중 안내
export const KakaoConsultButton = ({ sx }) => {
  const { notify } = useShop()
  const linkProps = KAKAO_CHANNEL_URL
    ? { component: 'a', href: KAKAO_CHANNEL_URL, target: '_blank', rel: 'noopener noreferrer' }
    : { onClick: () => notify(`카카오 상담은 준비 중이에요. 대표전화 ${COMPANY_INFO.tel}로 문의해 주세요.`, 'info') }

  return (
    <ButtonBase
      {...linkProps}
      aria-label="카카오톡 상담하기"
      sx={{
        alignItems: 'center',
        gap: 1,
        pl: 1.25,
        pr: 0.5,
        py: 0.75,
        flexShrink: 0,
        bgcolor: KAKAO_YELLOW,
        color: KAKAO_BROWN,
        borderRadius: 2,
        textAlign: 'left',
        transition: 'filter .2s',
        '&:hover': { filter: 'brightness(0.95)' },
        '&:focus-visible': { outline: '2px solid', outlineColor: KAKAO_BROWN, outlineOffset: 2 },
        ...sx,
      }}
    >
      {/* 카카오톡 공식 아이콘 (버튼 글자가 있어서 그림은 장식용) */}
      <Box component="img" src={kakaoTalkIcon} alt="" sx={{ display: 'block', width: 28, height: 28, borderRadius: 1.5 }} />
      <Box sx={{ lineHeight: 1.3 }}>
        <Box sx={{ fontSize: '0.8125rem', fontWeight: 700, whiteSpace: 'nowrap' }}>카카오 상담</Box>
        <Box sx={{ fontSize: '0.6875rem', opacity: 0.8, whiteSpace: 'nowrap' }}>1:1 채팅 문의</Box>
      </Box>
      <ChevronRightIcon sx={{ fontSize: 18 }} />
    </ButtonBase>
  )
}
