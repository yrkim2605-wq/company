import { useEffect, useRef, useState } from 'react'
import {
  AppBar,
  Autocomplete,
  Badge,
  Box,
  Button,
  ButtonBase,
  Container,
  IconButton,
  InputBase,
  MenuItem,
  MenuList,
  Typography,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import MenuIcon from '@mui/icons-material/Menu'
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined'
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined'
import { Link as RouterLink } from 'react-router-dom'
import logo from '../../assets/logo.png'
import { NAV_MENUS, NAV_RIGHT_MENUS, SEARCH_POPULAR_KEYWORDS, SEARCH_RECOMMENDED_KEYWORDS } from '../../constants/siteData'
import useNavAction from '../../hooks/useNavAction'
import MobileMenu from './MobileMenu'
import NavDropdown from './NavDropdown'
import CategoryMegaMenu from './CategoryMegaMenu'
import { ContactBox, KakaoConsultButton } from './HeaderContact'
import useShop from '../../hooks/useShop'
import { getCategoryName, getSuggestions } from '../../utils/productSearch'

// 검색창: 입력하면 상품 제안이 뜨고, 엔터·제안 선택·돋보기 클릭으로 검색
const NAV_BUTTON_SX = { px: 0, minWidth: 0, fontWeight: 500, height: '100%', borderRadius: 0 }

// 로그인·회원가입·장바구니: 아이콘 위, 글자 아래로 쌓아서 폭을 줄임 (전화·팩스·카카오 상담 자리 확보)
const STACKED_BUTTON_SX = {
  display: { xs: 'none', md: 'inline-flex' },
  flexDirection: 'column',
  gap: 0.25,
  minWidth: 52,
  px: 0.75,
  fontSize: '0.75rem',
  lineHeight: 1.2,
  whiteSpace: 'nowrap',
  // 아이콘 칸 높이를 고정: 장바구니만 숫자 배지로 감싸져 있어 글자 위치가 달라지는 것 방지
  '& .MuiButton-startIcon': { m: 0, height: 24, alignItems: 'center' },
}

// 추천·인기 검색어 패널: 검색창이 비어 있을 때 포커스하면 뜸 (레퍼런스: 검색창_래퍼런스.png)
// 글자를 입력하면 바로 아래 Autocomplete 쪽 상품 제안으로 넘어가므로 이 패널은 닫음
const SearchSuggestPanel = ({ onSelect }) => (
  <Box
    onMouseDown={(event) => event.preventDefault()}
    sx={{
      position: 'absolute',
      top: '100%',
      left: 0,
      right: 0,
      mt: 0.5,
      p: 2.5,
      bgcolor: '#fff',
      border: '1px solid #E5E7EB',
      borderRadius: 2,
      boxShadow: '0 12px 32px rgba(17,24,39,0.12)',
      zIndex: 20,
    }}
  >
    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, color: 'text.secondary', mb: 1.25 }}>추천 검색어</Typography>
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
      {SEARCH_RECOMMENDED_KEYWORDS.map((word) => (
        <ButtonBase
          key={word}
          onClick={() => onSelect(word)}
          sx={{
            px: 1.75,
            py: 0.625,
            border: '1px solid #E5E7EB',
            borderRadius: 999,
            fontSize: '0.8125rem',
            fontWeight: 500,
            transition: 'border-color .15s, background-color .15s, color .15s',
            '&:hover': { borderColor: 'primary.main', color: 'primary.main', bgcolor: '#FFF9F5' },
          }}
        >
          {word}
        </ButtonBase>
      ))}
    </Box>

    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, color: 'text.secondary', mb: 1.25 }}>인기 검색어</Typography>
    {/* 레퍼런스(검색창_래퍼런스.png)의 실시간 검색어처럼 왼쪽 칸에 1~5위, 오른쪽 칸에 6~10위가 순서대로 내려가야 하는데
        grid-auto-flow 기본값(row)로는 1,2 / 3,4 / 5,6 처럼 번갈아 배치돼 세로로 보면 순서가 안 맞았음(2026-12-23 지적) —
        auto-flow를 column으로 바꿔 왼쪽 칸부터 채우게 함 */}
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gridTemplateRows: `repeat(${Math.ceil(SEARCH_POPULAR_KEYWORDS.length / 2)}, auto)`,
        gridAutoFlow: 'column',
        columnGap: 3,
      }}>
      {SEARCH_POPULAR_KEYWORDS.map((word, index) => (
        <ButtonBase
          key={word}
          onClick={() => onSelect(word)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            py: 0.75,
            justifyContent: 'flex-start',
            borderRadius: 1,
            '& .kw-text': { transition: 'color .15s' },
            '&:hover': { bgcolor: '#F5F6F7', '& .kw-text': { color: 'primary.main' } },
          }}
        >
          <Typography sx={{ width: 18, flexShrink: 0, fontSize: '0.8125rem', fontWeight: 700, color: index < 3 ? 'primary.main' : 'text.secondary' }}>
            {index + 1}
          </Typography>
          <Typography className="kw-text" noWrap sx={{ fontSize: '0.875rem' }}>
            {word}
          </Typography>
        </ButtonBase>
      ))}
    </Box>
  </Box>
)

// 입력칸 안에서 돌아가며 보여줄 인기 검색어: 1~5위만 (2026-12-23 요청)
const SEARCH_TICKER_KEYWORDS = SEARCH_POPULAR_KEYWORDS.slice(0, 5)

const SearchBox = ({ query, onSearch, sx }) => {
  const [input, setInput] = useState(query)
  const [prevQuery, setPrevQuery] = useState(query)
  const [formElement, setFormElement] = useState(null)
  const [isSuggestOpen, setIsSuggestOpen] = useState(false)
  const [tickerIndex, setTickerIndex] = useState(0)
  const containerRef = useRef(null)

  // 바깥(필터 해제 등)에서 검색어가 바뀌면 입력칸도 맞춤
  if (query !== prevQuery) {
    setPrevQuery(query)
    setInput(query)
  }

  // 입력칸이 빈 동안 1위→2위→…→5위→다시 1위 순서로 자동으로 바뀜
  useEffect(() => {
    const id = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % SEARCH_TICKER_KEYWORDS.length)
    }, 2500)
    return () => clearInterval(id)
  }, [])

  // 검색창 바깥을 누르면 추천·인기 검색어 패널 닫기
  useEffect(() => {
    if (!isSuggestOpen) return undefined
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setIsSuggestOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [isSuggestOpen])

  const handleSubmit = (event) => {
    event.preventDefault()
    onSearch(input)
    setIsSuggestOpen(false)
  }

  const handleSelect = (event, value) => {
    // 제안(상품 객체)을 고른 경우만 처리: 직접 입력한 글자(문자열)는 form 제출이 처리해서 두 번 실행되지 않게 함
    if (value && typeof value === 'object') onSearch(value.name)
  }

  const handleSelectKeyword = (word) => {
    setInput(word)
    onSearch(word)
    setIsSuggestOpen(false)
  }

  return (
    <Box ref={containerRef} sx={{ position: 'relative', flex: 1, ...sx }}>
      <Box
        component="form"
        role="search"
        ref={setFormElement}
        onSubmit={handleSubmit}
        sx={{
          display: 'flex',
          border: '1px solid',
          borderColor: 'primary.main',
          borderRadius: 1,
          // 돋보기 버튼은 직각이라 둥근 테두리 모서리 밖으로 튀어나와 보였음(2026-12-23 지적) — 넘치는 부분을 잘라냄
          overflow: 'hidden',
        }}
      >
        <Box sx={{ position: 'relative', flex: 1, minWidth: 0 }}>
        <Autocomplete
          freeSolo
          fullWidth
          options={getSuggestions(input)}
          getOptionLabel={(option) => (typeof option === 'string' ? option : option.name)}
          filterOptions={(options) => options}
          inputValue={input}
          onInputChange={(event, value) => setInput(value)}
          onChange={handleSelect}
          // 목록 폭을 검색창 전체 폭에 맞춤 (기본값은 입력칸 폭이라 좁아서 상품명이 잘림)
          slotProps={{
            popper: { style: { width: formElement?.clientWidth }, placement: 'bottom-start' },
            paper: { sx: { mt: 0.5, boxShadow: 4 } },
          }}
          renderOption={(props, option) => {
            const { key, ...optionProps } = props
            return (
              <Box component="li" key={key} {...optionProps} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <Box component="img" src={option.image} alt="" sx={{ width: 36, height: 36, objectFit: 'contain' }} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" noWrap>
                    {option.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {getCategoryName(option.category)}
                  </Typography>
                </Box>
              </Box>
            )
          }}
          renderInput={(params) => (
            <InputBase
              ref={params.slotProps.input.ref}
              inputProps={{ ...params.slotProps.htmlInput, 'aria-label': '상품 검색' }}
              onFocus={() => setIsSuggestOpen(true)}
              // 입력칸 포커스 때 브라우저 기본 검은 테두리(outline)가 돋보기 버튼 옆에 따로 생겨서(2026-12-23 확인) 꺼둠 —
              // 이미 바깥에 주황 테두리(border)가 있어서 없어도 포커스 여부를 알아보는 데 문제없음
              sx={{ flex: 1, px: 2, fontSize: '0.875rem', height: '100%', '& input': { outline: 'none' } }}
            />
          )}
        />

        {/* 입력칸이 비어 있을 때, 기존 고정 안내 문구 대신 인기 검색어 1~5위를 순서대로 돌려가며 보여줌(2026-12-23 요청).
            네이티브 placeholder는 글자를 바꿔 끼워도 애니메이션을 줄 수 없어서, 입력칸 위에 포인터 이벤트 없는
            오버레이로 직접 그리고, 글자가 있거나 포커스해서 입력 중일 때는 실제 입력 글자가 보이게 가림 */}
        {!input.trim() && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              pl: 2,
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            <Typography
              key={tickerIndex}
              noWrap
              sx={{
                fontSize: '0.875rem',
                color: 'text.secondary',
                '@keyframes searchTickerIn': {
                  from: { opacity: 0, transform: 'translateY(8px)' },
                  to: { opacity: 1, transform: 'translateY(0)' },
                },
                animation: 'searchTickerIn .35s ease',
              }}
            >
              <Box component="span" sx={{ color: 'primary.main', fontWeight: 700, mr: 0.5 }}>
                {tickerIndex + 1}위
              </Box>
              {SEARCH_TICKER_KEYWORDS[tickerIndex]}
            </Typography>
          </Box>
        )}
        </Box>

        <IconButton
          type="submit"
          aria-label="검색"
          sx={{
            bgcolor: 'primary.main',
            color: '#fff',
            borderRadius: 0,
            px: 1.5,
            '&:hover': { bgcolor: 'primary.dark' },
          }}
        >
          <SearchIcon />
        </IconButton>
      </Box>

      {isSuggestOpen && !input.trim() && <SearchSuggestPanel onSelect={handleSelectKeyword} />}
    </Box>
  )
}

const Header = ({ query, onSearch, onSelectCategory, onHome }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const { cartCount, openCart } = useShop()
  const handleNavAction = useNavAction()

  const handleLogoClick = () => {
    onHome()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDrawerToggle = () => {
    setIsDrawerOpen((prev) => !prev)
  }

  return (
    <AppBar position="static" color="inherit" elevation={0}>
      {/* 1단: 로고 + 검색 + 로그인/회원가입/장바구니 */}
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2, lg: 2.5 }, minHeight: { xs: 56, md: 72, lg: 92 }, py: { lg: 1 } }}>
          <IconButton onClick={handleDrawerToggle} sx={{ display: { md: 'none' } }} aria-label="메뉴 열기">
            <MenuIcon />
          </IconButton>
          {/* 로고 = 홈으로 가는 링크 (이미 홈이면 필터를 풀고 맨 위로) */}
          <Box
            component={RouterLink}
            to="/"
            onClick={handleLogoClick}
            aria-label="덕명눈솔 홈으로 이동"
            sx={{ display: 'flex', flexShrink: 0 }}
          >
            <Box component="img" src={logo} alt="DMNS 덕명눈솔" sx={{ display: 'block', height: { xs: 28, md: 38 } }} />
          </Box>

          <SearchBox query={query} onSearch={onSearch} sx={{ display: { xs: 'none', md: 'flex' }, maxWidth: 560 }} />

          {/* 넓은 화면(lg 이상): 대표전화·팩스 상자 + 카카오 상담 버튼 */}
          <ContactBox sx={{ display: { xs: 'none', lg: 'flex' } }} />
          <KakaoConsultButton sx={{ display: { xs: 'none', lg: 'flex' } }} />

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 'auto' }}>
            {/* 대표번호: 자리가 좁은 화면(md~lg)에서만 작게 표시, 누르면 바로 전화 연결 */}
            <Box
              component="a"
              href="tel:16449879"
              aria-label="대표번호 1644-9879 전화하기"
              sx={{
                display: { xs: 'none', md: 'flex', lg: 'none' },
                alignItems: 'center',
                gap: 0.5,
                mr: 1,
                pr: 2,
                borderRight: '1px solid',
                borderColor: 'divider',
                fontSize: '0.875rem',
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}
            >
              <PhoneOutlinedIcon sx={{ fontSize: 18, color: 'primary.main' }} />
              1644-9879
            </Box>
            <IconButton
              component="a"
              href="tel:16449879"
              aria-label="대표번호 1644-9879 전화하기"
              sx={{ display: { md: 'none' }, color: 'primary.main' }}
            >
              <PhoneOutlinedIcon />
            </IconButton>
            <Button
              startIcon={<PersonOutlinedIcon sx={{ color: 'primary.main' }} />}
              color="inherit"
              size="small"
              onClick={() => handleNavAction({ id: 'login', action: { type: 'soon' } })}
              sx={STACKED_BUTTON_SX}
            >
              로그인
            </Button>
            <Button
              startIcon={<PersonAddAltOutlinedIcon sx={{ color: 'primary.main' }} />}
              color="inherit"
              size="small"
              onClick={() => handleNavAction({ id: 'signup', action: { type: 'soon' } })}
              sx={STACKED_BUTTON_SX}
            >
              회원가입
            </Button>
            <Button
              startIcon={
                <Badge badgeContent={cartCount} color="primary" max={99}>
                  <ShoppingCartOutlinedIcon sx={{ color: 'primary.main' }} />
                </Badge>
              }
              color="inherit"
              size="small"
              onClick={openCart}
              aria-label={`장바구니 (${cartCount}개)`}
              sx={STACKED_BUTTON_SX}
            >
              장바구니
            </Button>
            <IconButton aria-label={`장바구니 (${cartCount}개)`} onClick={openCart} sx={{ display: { md: 'none' } }}>
              <Badge badgeContent={cartCount} color="primary" max={99}>
                <ShoppingCartOutlinedIcon />
              </Badge>
            </IconButton>
          </Box>
        </Box>

        {/* 모바일 검색창 */}
        <Box sx={{ display: { xs: 'flex', md: 'none' }, pb: 1.5 }}>
          <SearchBox query={query} onSearch={onSearch} />
        </Box>
      </Container>

      {/* 2단: 검정 메뉴 바 */}
      <Box sx={{ display: { xs: 'none', md: 'block' }, bgcolor: '#111', color: '#fff' }}>
        <Container maxWidth="lg">
          <Box component="nav" aria-label="주 메뉴" sx={{ display: 'flex', alignItems: 'center', height: 48, gap: 4 }}>
            <NavDropdown
              label="전체 카테고리"
              startIcon={<MenuIcon sx={{ color: 'primary.main' }} />}
              buttonSx={{ fontWeight: 700 }}
              // 레퍼런스(래퍼런스_2차 카테고리.png)처럼 왼쪽 1차 분류 + 오른쪽 세부 분류로 된 큰 메뉴
              // 폭 1080px: 오른쪽 2차 분류 3열의 사진·글자를 크게 보여주기 위해 넓힘 (화면이 좁으면 화면 폭에 맞춤)
              panelSx={{ width: 'min(1080px, calc(100vw - 48px))', p: 0, overflow: 'hidden', borderRadius: '0 0 8px 8px' }}
            >
              {(close) => <CategoryMegaMenu onClose={close} />}
            </NavDropdown>

            {NAV_MENUS.map((menu) =>
              menu.children ? (
                <NavDropdown key={menu.id} label={menu.label}>
                  {(close) => (
                    <MenuList>
                      {menu.children.map((child) => (
                        <MenuItem
                          key={child.id}
                          onClick={() => {
                            close()
                            handleNavAction(child)
                          }}
                        >
                          {child.label}
                        </MenuItem>
                      ))}
                    </MenuList>
                  )}
                </NavDropdown>
              ) : (
                <Button key={menu.id} color="inherit" onClick={() => handleNavAction(menu)} sx={NAV_BUTTON_SX}>
                  {menu.label}
                </Button>
              ),
            )}

            <Box sx={{ ml: 'auto', display: 'flex', gap: 3, height: '100%' }}>
              {NAV_RIGHT_MENUS.map((menu) => (
                <Button key={menu.id} color="inherit" onClick={() => handleNavAction(menu)} sx={NAV_BUTTON_SX}>
                  {menu.label}
                </Button>
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      <MobileMenu
        open={isDrawerOpen}
        onClose={handleDrawerToggle}
        onSelectCategory={onSelectCategory}
        onSelectItem={handleNavAction}
      />
    </AppBar>
  )
}

export default Header
