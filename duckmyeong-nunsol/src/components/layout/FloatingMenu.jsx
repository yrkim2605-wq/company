import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge, Box, Button, ButtonBase, Divider, IconButton, Paper, Popover, Typography, useMediaQuery } from '@mui/material'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import RequestQuoteOutlinedIcon from '@mui/icons-material/RequestQuoteOutlined'
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined'
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined'
import kakaoTalkIcon from '../../assets/brand/kakaotalk.webp'
import blogIcon from '../../assets/brand/blog.png'
import channelTalkIcon from '../../assets/brand/channeltalk.png'
import PhoneIcon from '@mui/icons-material/Phone'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import HeadsetMicIcon from '@mui/icons-material/HeadsetMic'
import CloseIcon from '@mui/icons-material/Close'
import { COMPANY_INFO } from '../../constants/siteData'
import useShop from '../../hooks/useShop'
import useNavAction from '../../hooks/useNavAction'

const SCROLL_SHOW_POSITION = 300

// 업무기능: 쇼핑하면서 자주 쓰는 기능 바로가기 (상담 메뉴와 구분되도록 선 아이콘 + 글자)
const WORK_MENUS = [
  { id: 'cart', label: '장바구니', Icon: ShoppingCartOutlinedIcon },
  { id: 'quote', label: '온라인견적', Icon: RequestQuoteOutlinedIcon },
  { id: 'order', label: '주문/배송', Icon: LocalShippingOutlinedIcon },
  { id: 'my', label: 'MY', Icon: AccountCircleOutlinedIcon },
]

// 본문(1360px) 양옆에 메뉴가 들어갈 여유가 있는 폭 (이보다 좁으면 상품 카드를 가리므로 접어 둠)
const WIDE_SCREEN_QUERY = '(min-width:1540px)'

// 아이콘 배경색: 카카오톡·채널톡·블로그는 각 서비스의 대표 색상, 전화·계좌는 사이트 색상
// hasPanel이 true인 메뉴는 누르면 안내 창이 열림
const CONSULT_MENUS = [
  { id: 'phone', label: '전화', bgcolor: '#F26A1B', color: '#fff', Icon: PhoneIcon, hasPanel: true },
  // image가 있으면 아이콘 대신 그 이미지로 동그라미를 채움 (카카오톡·채널톡·블로그 공식 아이콘)
  { id: 'kakao', label: '카카오톡', bgcolor: '#FEE500', color: '#3A1D1D', image: kakaoTalkIcon },
  { id: 'channel', label: '채널톡', bgcolor: '#6A4CFF', color: '#fff', image: channelTalkIcon },
  { id: 'blog', label: '블로그', bgcolor: '#03C75A', color: '#fff', image: blogIcon },
  { id: 'account', label: '계좌', bgcolor: '#111111', color: '#fff', Icon: AccountBalanceIcon, hasPanel: true },
]

// 화면 오른쪽에 고정되는 상담 배너 + 맨 위로 올라가기 버튼
// 넓은 화면: 항상 펼쳐져 있음 / 좁은 화면: 상담 버튼을 누르면 펼쳐져서 상품을 가리지 않음
const FloatingMenu = () => {
  const isWide = useMediaQuery(WIDE_SCREEN_QUERY)
  const [isTopButtonVisible, setIsTopButtonVisible] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [panel, setPanel] = useState({ id: null, anchorEl: null })
  const { notify, cartCount, quoteCount, openCart } = useShop()
  const navigate = useNavigate()
  const handleNavAction = useNavAction()

  // 업무기능 메뉴 누르기: 좁은 화면에서는 동작 후 메뉴를 접어서 화면을 가리지 않게 함
  const handleWorkMenu = (id) => {
    if (id === 'cart') openCart()
    else if (id === 'quote') navigate('/quote')
    else handleNavAction({ id, action: { type: 'soon' } }) // 주문/배송, MY는 아직 준비 중
    setIsOpen(false)
  }

  const badgeCounts = { cart: cartCount, quote: quoteCount }

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleToggle = () => {
    setIsOpen((prev) => !prev)
  }

  const handlePanelOpen = (id) => (event) => {
    setPanel({ id, anchorEl: event.currentTarget })
  }

  const handlePanelClose = () => {
    setPanel({ id: null, anchorEl: null })
  }

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(COMPANY_INFO.accountNumber)
      notify('계좌번호가 복사되었습니다')
    } catch {
      // 복사 권한이 없거나 지원하지 않는 환경: 번호가 화면에 그대로 보이므로 직접 선택해서 복사하도록 안내
      notify('복사하지 못했어요. 계좌번호를 직접 선택해서 복사해 주세요', 'warning')
    }
  }

  useEffect(() => {
    const handleScroll = () => {
      setIsTopButtonVisible(window.scrollY > SCROLL_SHOW_POSITION)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <>
      <Box
        sx={{
          position: 'fixed',
          right: isWide ? 20 : 10,
          bottom: isWide ? 'auto' : 16,
          // 헤더(약 120px)와 겹치지 않도록 화면 가운데보다 60px 아래를 기준으로 배치
          top: isWide ? 'calc(50% + 60px)' : 'auto',
          transform: isWide ? 'translateY(-50%)' : 'none',
          zIndex: 1200,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <Paper
          elevation={1}
          sx={{
            display: isWide || isOpen ? 'flex' : 'none',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1,
            p: 1,
            // 위아래가 둥근 모양이라 맨 위 제목·맨 아래 아이콘이 테두리에 붙지 않도록 여백을 더 줌
            pt: 2.25,
            pb: 1.5,
            // 2026-12-24 피드백: 그림자를 약하게(elevation 3→1), 모서리 곡률도 줄임
            borderRadius: 3,
            // 키가 작은 화면에서도 메뉴가 잘리지 않도록 안에서 스크롤
            // 아래로 내린 만큼 높이를 줄여서, 메뉴가 길어도 위쪽은 헤더 밑(약 136px)에서 시작하고 아래쪽은 화면 안에 들어오게 함
            maxHeight: isWide ? 'calc(100vh - 152px)' : 'calc(100vh - 140px)',
            overflowY: 'auto',
            scrollbarWidth: 'none',
          }}
        >
          {WORK_MENUS.map(({ id, label, Icon }) => (
            <ButtonBase
              key={id}
              onClick={() => handleWorkMenu(id)}
              aria-label={badgeCounts[id] ? `${label} (${badgeCounts[id]}개)` : label}
              sx={{
                flexDirection: 'column',
                gap: 0.25,
                width: isWide ? 56 : 52,
                py: 0.5,
                borderRadius: 2,
                color: 'text.primary',
                transition: 'background-color .2s, color .2s',
                '&:hover': { bgcolor: '#FFF4ED', color: 'primary.main' },
                '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
              }}
            >
              <Badge badgeContent={badgeCounts[id]} color="primary" max={99}>
                <Icon sx={{ fontSize: 24 }} />
              </Badge>
              <Box component="span" sx={{ fontSize: '0.6875rem', lineHeight: 1.2, whiteSpace: 'nowrap' }}>
                {label}
              </Box>
            </ButtonBase>
          ))}

          <Divider flexItem sx={{ my: 0.5 }} />
          {CONSULT_MENUS.map(({ id, label, bgcolor, color, Icon, image, hasPanel }) => (
            <Box key={id} sx={{ textAlign: 'center' }}>
              <IconButton
                aria-label={hasPanel ? `${label} 안내 보기` : label}
                onClick={hasPanel ? handlePanelOpen(id) : undefined}
                sx={{
                  width: isWide ? 48 : 40,
                  height: isWide ? 48 : 40,
                  bgcolor,
                  color,
                  p: image ? 0 : undefined,
                  // 모든 상담 버튼을 모서리가 살짝 둥근 네모로 통일 (앱 아이콘 모양)
                  borderRadius: '22%',
                  overflow: 'hidden',
                  '&:hover': { bgcolor, filter: 'brightness(0.92)' },
                }}
              >
                {image ? <Box component="img" src={image} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon />}
              </IconButton>
              {isWide && (
                <Typography variant="caption" sx={{ display: 'block', mt: 0.25, fontSize: '0.6875rem', color: 'text.secondary' }}>
                  {label}
                </Typography>
              )}
            </Box>
          ))}
        </Paper>

        {/* 좁은 화면 전용: 상담 메뉴 열기/닫기 */}
        {!isWide && (
          <IconButton
            aria-label={isOpen ? '상담 메뉴 닫기' : '상담 메뉴 열기'}
            onClick={handleToggle}
            sx={{
              width: 44,
              height: 44,
              bgcolor: 'primary.main',
              color: '#fff',
              boxShadow: 1,
              '&:hover': { bgcolor: 'primary.dark' },
            }}
          >
            {isOpen ? <CloseIcon /> : <HeadsetMicIcon />}
          </IconButton>
        )}

        {/* 맨 위로 올라가기: 스크롤을 내렸을 때만 표시 */}
        <IconButton
          aria-label="맨 위로 올라가기"
          onClick={handleScrollTop}
          sx={{
            width: 44,
            height: 44,
            bgcolor: '#111',
            color: '#fff',
            boxShadow: 1,
            opacity: isTopButtonVisible ? 1 : 0,
            pointerEvents: isTopButtonVisible ? 'auto' : 'none',
            transition: 'opacity .2s',
            '&:hover': { bgcolor: 'primary.main' },
          }}
        >
          <KeyboardArrowUpIcon />
        </IconButton>
      </Box>

      {/* 안내 창: 메뉴 왼쪽에 뜸 (전화 = 상담시간, 계좌 = 입금계좌 + 복사) */}
      <Popover
        open={Boolean(panel.anchorEl)}
        anchorEl={panel.anchorEl}
        onClose={handlePanelClose}
        anchorOrigin={{ vertical: 'center', horizontal: 'left' }}
        transformOrigin={{ vertical: 'center', horizontal: 'right' }}
        slotProps={{ paper: { sx: { mr: 1.5, p: 2.5, borderRadius: 2, width: 300, maxWidth: 'calc(100vw - 90px)' } } }}
      >
        {panel.id === 'phone' && (
          <Box>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              대표전화
            </Typography>
            <Typography component="a" href="tel:16449879" sx={{ display: 'block', fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.3 }}>
              {COMPANY_INFO.tel}
            </Typography>
            {/* 헤더에 따로 있던 사무실 전화·팩스 상자를 없애고 이 안내창으로 옮김 — 2026-12-24 피드백 */}
            <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
              {[COMPANY_INFO.officeTel, COMPANY_INFO.officeTel2].map((number) => (
                <Typography
                  key={number}
                  component="a"
                  href={`tel:${number.replace(/-/g, '')}`}
                  sx={{ display: 'block', fontSize: '0.9375rem', fontWeight: 600, color: 'text.primary' }}
                >
                  {number}
                </Typography>
              ))}
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                팩스 {COMPANY_INFO.fax}
              </Typography>
            </Box>
            <Box sx={{ my: 1.5, py: 1.5, borderTop: '1px solid #E5E7EB', borderBottom: '1px solid #E5E7EB' }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.9375rem' }}>상담시간 {COMPANY_INFO.hours}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                휴무 {COMPANY_INFO.holiday}
              </Typography>
            </Box>
            <Button component="a" href="tel:16449879" variant="contained" size="small" startIcon={<PhoneIcon />} fullWidth>
              전화 걸기
            </Button>
          </Box>
        )}

        {panel.id === 'account' && (
          <Box>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              입금계좌 안내
            </Typography>
            <Typography sx={{ fontWeight: 700, fontSize: '1.0625rem', mt: 0.5, whiteSpace: 'nowrap' }}>{COMPANY_INFO.bank}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
              예금주 {COMPANY_INFO.accountHolder}
            </Typography>
            <Button variant="contained" size="small" startIcon={<ContentCopyIcon />} onClick={handleCopyAccount} fullWidth>
              계좌번호 복사
            </Button>
          </Box>
        )}
      </Popover>
    </>
  )
}

export default FloatingMenu
