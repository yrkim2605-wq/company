import { Box, ButtonBase, Divider, Link } from '@mui/material'
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined'
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined'
import kakaoTalkIcon from '../../assets/brand/kakaotalk.webp'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { COMPANY_INFO, KAKAO_CHANNEL_URL } from '../../constants/siteData'
import useShop from '../../hooks/useShop'

const KAKAO_YELLOW = '#FEE500'
const KAKAO_BROWN = '#3A1D1D'

const toTelHref = (number) => `tel:${number.replace(/-/g, '')}`

// 아이콘 + (항목 이름 / 번호들) 한 묶음
const ContactItem = ({ Icon, label, children }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
    <Icon sx={{ fontSize: 20, color: 'primary.main' }} />
    <Box sx={{ lineHeight: 1.3 }}>
      <Box sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>{label}</Box>
      {children}
    </Box>
  </Box>
)

const numberSx = { display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: 'text.primary', whiteSpace: 'nowrap' }

// 헤더 검색창 오른쪽: 대표전화·팩스 안내 상자 (전화번호는 누르면 바로 전화 연결)
export const ContactBox = ({ sx }) => (
  <Box
    sx={{
      alignItems: 'center',
      gap: 1.5,
      px: 1.5,
      py: 0.75,
      flexShrink: 0,
      border: '1px solid',
      borderColor: 'primary.light',
      borderRadius: 2,
      ...sx,
    }}
  >
    <ContactItem Icon={PhoneOutlinedIcon} label="대표전화">
      {[COMPANY_INFO.tel, COMPANY_INFO.officeTel, COMPANY_INFO.officeTel2].map((number) => (
        <Link key={number} href={toTelHref(number)} underline="hover" aria-label={`대표전화 ${number} 전화하기`} sx={numberSx}>
          {number}
        </Link>
      ))}
    </ContactItem>
    <Divider orientation="vertical" flexItem />
    <ContactItem Icon={PrintOutlinedIcon} label="팩스">
      <Box component="span" sx={numberSx}>
        {COMPANY_INFO.fax}
      </Box>
    </ContactItem>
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
