import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Box, ButtonBase, CircularProgress, Container, IconButton, Pagination, Typography } from '@mui/material'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import CloseIcon from '@mui/icons-material/Close'
import GridViewIcon from '@mui/icons-material/GridView'
import ViewListIcon from '@mui/icons-material/ViewList'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import { BrandLabel } from '../components/category/FilterSidebar'
import ListProductCard from '../components/category/ListProductCard'
import CategoryCards from '../components/home/CategoryCards'
import { PAGE_SIZE_OPTIONS, SORT_OPTIONS } from '../constants/categoryList'
import { MEGA_MENU_CATEGORIES, getLevel2Categories } from '../constants/megaMenu'
import { BRANDS, COMPANY_INFO } from '../constants/siteData'
import useCategoryGroupProducts from '../hooks/useCategoryGroupProducts'
import usePageTitle from '../hooks/usePageTitle'

const LINE = '1px solid #D1D5DB'
const THUMB_SIZE = 64 // 2차 분류 카드 왼쪽 아이콘 크기

// 외측 마이크로미터(1차 분류번호 40)는 각 2차 분류의 mitutoyosquare.com 첫 상품 사진(600x600, 고화질)에서
// 팁(측정 조) 부분만 잘라 확대해 둔 사진이 있음 (assets/category/tip/{2차 분류 번호}.jpg). 없는 분류는
// 기존 2차 분류 대표 사진(item.image)을 그대로 씀
const TIP_IMAGES = import.meta.glob('../assets/category/tip/*.jpg', { eager: true, import: 'default' })
const getTipImage = (id) => TIP_IMAGES[`../assets/category/tip/${id}.jpg`] ?? null

// 외측 마이크로미터(40)의 2차 분류는 디자인팀이 만든 선 아이콘(assets/category/icon/{2차 분류 번호}.svg)으로
// 그리드형 카드를 씀 (다른 1차 분류는 기존 사진 아이콘 리스트형 그대로)
const ICON_SOURCE_ID = '40'
const ICON_IMAGES = import.meta.glob('../assets/category/icon/*.svg', { eager: true, import: 'default' })
const getIconImage = (id) => ICON_IMAGES[`../assets/category/icon/${id}.svg`] ?? null

// 작은 선택창 (브라우저 기본 select)
const SmallSelect = ({ label, value, options, onChange, minWidth = 96 }) => (
  <Box
    component="select"
    aria-label={label}
    value={value}
    onChange={onChange}
    sx={{
      minWidth,
      maxWidth: 240,
      height: 28,
      px: 1,
      border: LINE,
      borderRadius: 1,
      bgcolor: '#fff',
      font: 'inherit',
      fontSize: '0.75rem',
      fontWeight: 500,
      cursor: 'pointer',
      '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
    }}
  >
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </Box>
)

// 상품 위 필터 전용 선택창 (알약 모양, 값을 고르면 주황색으로 강조)
const FilterSelect = ({ label, value, options, onChange, minWidth = 96 }) => (
  <Box
    component="select"
    aria-label={label}
    value={value}
    onChange={onChange}
    sx={{
      minWidth,
      maxWidth: 240,
      height: 34,
      px: 1.5,
      border: '1px solid #E5E7EB',
      borderRadius: 999,
      bgcolor: value ? '#FFF4ED' : '#fff',
      color: value ? 'primary.main' : 'inherit',
      font: 'inherit',
      fontSize: '0.8125rem',
      fontWeight: value ? 700 : 500,
      cursor: 'pointer',
      transition: 'border-color .15s, background-color .15s, box-shadow .15s',
      boxShadow: '0 1px 2px rgba(17,24,39,0.04)',
      '&:hover': { borderColor: 'primary.main' },
      '&:focus-visible': { outline: 'none', borderColor: 'primary.main', boxShadow: '0 0 0 3px rgba(242,106,27,0.15)' },
    }}
  >
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </Box>
)

// 선택한 조건 (주황 알약, X를 누르면 해제)
const SelectedChips = ({ filters, selected, onToggle }) => {
  const chips = filters.flatMap((filter) =>
    (selected[filter.key] ?? [])
      .map((value) => ({ filter, option: filter.options.find((option) => option.value === value) }))
      .filter(({ option }) => option),
  )

  if (chips.length === 0) return null

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
      {chips.map(({ filter, option }) => (
        <Box
          key={`${filter.key}-${option.value}`}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            height: 30,
            pl: 1.5,
            pr: 0.5,
            borderRadius: 999,
            bgcolor: 'primary.main',
            color: '#fff',
            fontSize: '0.8125rem',
            fontWeight: 700,
            boxShadow: '0 2px 6px rgba(242,106,27,0.25)',
          }}
        >
          {filter.key === 'brand' ? <BrandLabel option={option} height={13} /> : option.label}
          <IconButton
            size="small"
            aria-label={`${option.label} 조건 해제`}
            onClick={() => onToggle(filter.key, option.value)}
            sx={{ p: 0.25, color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}
          >
            <CloseIcon sx={{ fontSize: 15 }} />
          </IconButton>
        </Box>
      ))}
    </Box>
  )
}

// 레퍼런스(이미지/시안 1 사본 60.jpg)의 필터 항목: 제조사 다음에 측정범위·분해능·방수기능·데이터출력
// (이 사양을 가진 상품이 있는 2차 분류만 해당 필터에 걸림. 값은 constants/categoryList.js의 4010 정의와 같음)
const STATIC_FILTER_DEFS = {
  range: {
    label: '측정범위',
    options: [
      { value: '0-150', label: '0 - 150 mm' },
      { value: '150-300', label: '150 - 300 mm' },
      { value: '300+', label: '300 mm 이상' },
    ],
  },
  resolution: {
    label: '분해능',
    options: [
      { value: '0.001', label: '0.001 mm' },
      { value: '0.0001', label: '0.0001 mm' },
    ],
  },
  waterproof: {
    label: '방수기능',
    options: [
      { value: 'yes', label: '방수' },
      { value: 'no', label: '미방수' },
    ],
  },
  output: {
    label: '데이터 출력',
    options: [
      { value: 'yes', label: '출력 (SPC)' },
      { value: 'no', label: '미출력' },
    ],
  },
}

// 가격문의(null) 상품은 가격순 정렬에서 맨 뒤로
const sortProducts = (products, sort) => {
  const sorted = [...products]
  const priceOf = (product, fallback) => product.price ?? fallback
  if (sort === 'price-asc') sorted.sort((a, b) => priceOf(a, Infinity) - priceOf(b, Infinity))
  if (sort === 'price-desc') sorted.sort((a, b) => priceOf(b, -Infinity) - priceOf(a, -Infinity))
  if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name, 'ko'))
  return sorted
}

// 2차 분류 이름에서 1차 분류와 겹치는 글자(예: '마이크로미터')를 뺌
const stripDuplicateWord = (name, word) => name.replace(new RegExp(`\\s*${word}\\s*`, 'g'), ' ').trim() || name

// 외측 마이크로미터(40)의 2차 분류 이름에는 '마이크로미터'가 중복으로 들어있어 따로 빼 줌
// (다른 1차 분류 이름은 2차 분류 이름과 겹치는 낱말이 뚜렷하지 않아 그대로 둠)
const DEDUPE_WORD_BY_SOURCE_ID = { 40: '마이크로미터' }

// 외측 마이크로미터(40)는 제목 옆에 세부 분류 수 대신 '디지매틱+아날로그'를 보여줌 (디자인 피드백, 2026-12-16)
const TITLE_BADGE_BY_SOURCE_ID = { 40: '디지매틱+아날로그' }

// 코드가 3개 이상이면 카드마다 몇 개까지 보이는지 들쭉날쭉하지 않도록 무조건 2개까지만 보여주고 '…'을 붙임.
// 2개 이하일 때는 실제 보이는 칸 너비(px)를 재서, 중간에 잘리지 않도록 온전히 들어가는 것까지만 넣고 '…'을 붙임
// (글자 수로 어림잡으면 카드 너비가 바뀔 때(화면 크기별 칸 수가 다름) 안 맞을 수 있어서 직접 캔버스로 글자 폭을 잼)
let measureCanvas = null
const fitSeriesCodeText = (codes, maxWidth, font) => {
  if (codes.length === 0) return ''
  const capped = codes.length >= 3 ? codes.slice(0, 2) : codes
  const suffix = codes.length >= 3 ? ' …' : ''
  measureCanvas ??= document.createElement('canvas')
  const ctx = measureCanvas.getContext('2d')
  ctx.font = font
  let result = capped[0]
  for (let i = 1; i < capped.length; i += 1) {
    const next = `${result}, ${capped[i]}`
    if (ctx.measureText(next + suffix).width > maxWidth) return `${result} …`
    result = next
  }
  return result + suffix
}

// 그 2차 분류 상품들의 코드를 한 줄 보조 정보로 (다 안 들어가면 코드 단위로만 줄이고 …을 붙임)
const SeriesCode = ({ codes }) => {
  const ref = useRef(null)
  const [text, setText] = useState('')

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || codes.length === 0) {
      setText('')
      return undefined
    }
    const measure = () => {
      const font = window.getComputedStyle(el).font
      setText(fitSeriesCodeText(codes, el.clientWidth, font))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [codes])

  // 코드가 없어도 이 줄 높이만큼은 그대로 차지하게 함 (카드마다 높이가 들쭉날쭉해지지 않도록)
  return (
    <Typography ref={ref} sx={{ mt: 0.25, fontSize: '0.75rem', color: 'text.disabled', whiteSpace: 'nowrap', overflow: 'hidden' }}>
      {text || ' '}
    </Typography>
  )
}

// 2차 분류 카드 1장 (누르면 그 2차 분류 페이지로): 왼쪽 아이콘(팁 사진 있으면 그걸, 없으면 기존 대표 사진)
// + 오른쪽에 이름과, 그 분류 상품 코드를 알면 시리즈 코드를, 모르면 상품 수를 보조 정보로 보여줌
// 모든 1차 분류가 같은 모양을 씀 (예전엔 외측마이크로미터만 이 모양이었는데 다른 분류와 통일함)
const Level2Card = ({ item, onSelect, displayName, codes }) => (
  <ButtonBase
    onClick={onSelect}
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
      gap: 2,
      width: '100%',
      minWidth: 0,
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
    <Box
      component="img"
      src={getTipImage(item.id) ?? item.image}
      alt=""
      sx={{
        width: THUMB_SIZE,
        height: THUMB_SIZE,
        flexShrink: 0,
        objectFit: 'contain',
        borderRadius: 1.5,
        bgcolor: '#fff',
      }}
    />
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography className="item-name" sx={{ fontSize: '0.9375rem', fontWeight: 700, lineHeight: 1.4, wordBreak: 'keep-all' }}>
        {displayName}
      </Typography>
      {codes.length > 0 ? (
        <SeriesCode codes={codes} />
      ) : (
        <Typography sx={{ mt: 0.25, fontSize: '0.75rem', color: 'text.secondary' }}>
          {item.productCount > 0 ? `상품 ${item.productCount.toLocaleString()}개` : '상품 준비 중'}
        </Typography>
      )}
    </Box>
  </ButtonBase>
)

// 외측 마이크로미터 2차 분류별 시리즈 코드 (시안 '시안 1 사본 130.jpg'에 적힌 값을 그대로 옮김.
// 실제 상품 데이터로 계산한 코드(codesByItem)와는 다를 수 있음 — 이 카드는 시안 텍스트를 그대로 보여줌.
// 다른 카드(SeriesCode)와 같은 규칙으로, 코드가 3개 이상이면 2개까지만 적고 '…'을 붙임)
// 디자인 피드백(2026-12-16)으로 표준외측(4010+4030)·악세서리(40k0+40g0)가 합쳐져서 그 코드도 합쳐 보여줌
const ICON_CARD_CODE_TEXT = {
  '4010': '293, 102 …',
  '4020': '293(퀀터), 406(직진식)',
  '4040': '104, 105 …',
  '4050': '143, 343',
  '4060': '122, 422',
  '4070': '111,331',
  '4080': '112, 142 …',
  '4090': '115, 295 …',
  '40a0': '123, 169 …',
  '40b0': '124, 324',
  '40c0': '125, 126 …',
  '40d0': '114, 314',
  '40e0': '117, 317',
  '40f0': '118, 119 …',
  '40h0': '227',
  '40i0': '107, 113 …',
  '40j0': '디지매틱, 아날로그',
  '40k0': '116, 146 …',
}

// 외측 마이크로미터 전용 2차 분류 카드: 왼쪽은 선 아이콘, 세로 구분선 오른쪽은 이름+시리즈 코드 (가운데 정렬)
// (디자인팀 시안 '시안 1 사본 130.jpg' 기준: 칸 하나가 아이콘 칸 / 텍스트 칸으로 나뉜 표 모양)
const IconGridCard = ({ item, onSelect, displayName }) => (
  <ButtonBase
    onClick={onSelect}
    sx={{
      display: 'flex',
      alignItems: 'stretch',
      width: '100%',
      minWidth: 0,
      minHeight: 84,
      border: '1px solid #E5E7EB',
      borderRadius: 2,
      bgcolor: '#fff',
      textAlign: 'center',
      overflow: 'hidden',
      transition: 'border-color .15s, background-color .15s, box-shadow .15s',
      '& .item-name': { transition: 'color .15s' },
      '&:hover, &:focus-visible': {
        borderColor: 'primary.main',
        bgcolor: '#FFF9F5',
        boxShadow: '0 4px 12px rgba(242,106,27,0.12)',
        '& .item-divider': { borderColor: 'primary.main' },
        '& .item-name': { color: 'primary.main' },
      },
    }}
  >
    <Box
      className="item-divider"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 96,
        flexShrink: 0,
        px: 1,
        borderRight: '1px solid #E5E7EB',
        transition: 'border-color .15s',
      }}
    >
      <Box component="img" src={getIconImage(item.id) ?? item.image} alt="" sx={{ width: '100%', height: 48, objectFit: 'contain' }} />
    </Box>
    <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ flex: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 2 }}>
        <Typography className="item-name" sx={{ fontSize: '0.9375rem', fontWeight: 700, lineHeight: 1.4, wordBreak: 'keep-all' }}>
          {displayName}
        </Typography>
      </Box>
      <Box sx={{ flex: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 2, borderTop: '1px solid #EEF0F2' }}>
        <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled' }}>{ICON_CARD_CODE_TEXT[item.id] || ' '}</Typography>
      </Box>
    </Box>
  </ButtonBase>
)

// 이 1차 분류에 속한 2차 분류 전체의 상품을 한 번에 보여주는 '전체 상품' 영역 (2차 분류 목록 아래)
const GroupProductSection = ({ status, allProducts }) => {
  const [selected, setSelected] = useState({})
  const [sort, setSort] = useState('popular')
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0])
  const [currentPage, setCurrentPage] = useState(1)
  const [view, setView] = useState('grid')
  const [isStuck, setIsStuck] = useState(false)
  const sentinelRef = useRef(null)

  // 필터 줄 바로 위에 둔 '감시용' 요소가 화면 맨 위(0px)를 넘어가면(= 필터 줄이 맨 위에 붙으면) isStuck을 true로
  useEffect(() => {
    const checkStuck = () => {
      const rect = sentinelRef.current?.getBoundingClientRect()
      if (rect) setIsStuck(rect.top <= 0)
    }
    checkStuck()
    window.addEventListener('scroll', checkStuck, { passive: true })
    window.addEventListener('resize', checkStuck)
    return () => {
      window.removeEventListener('scroll', checkStuck)
      window.removeEventListener('resize', checkStuck)
    }
  }, [])

  // 필터 종류·옵션은 전체 상품 기준으로 정함
  // 제조사는 실제 있는 값만, 나머지(측정범위·분해능·방수기능·데이터출력)는 그 사양을 가진 상품이 있을 때만 보여줌
  const filters = useMemo(() => {
    const brands = [...new Set(allProducts.map((product) => product.brand).filter(Boolean))]
    const brandFilter = {
      key: 'brand',
      label: '제조사',
      options: brands.map((brand) => ({ value: brand, label: BRANDS.find((item) => item.id === brand)?.name ?? brand, logo: brand })),
    }
    const staticFilters = Object.entries(STATIC_FILTER_DEFS).map(([key, def]) => ({
      key,
      label: def.label,
      options: def.options.filter((option) => allProducts.some((product) => product[key] === option.value)),
    }))
    return [brandFilter, ...staticFilters].filter((filter) => filter.options.length > 0)
  }, [allProducts])

  const filtered = useMemo(() => {
    const matched = allProducts.filter((product) =>
      Object.entries(selected).every(([key, values]) => values.length === 0 || values.includes(product[key])),
    )
    return sortProducts(matched, sort)
  }, [allProducts, selected, sort])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  // 드롭다운 하나당 값 하나만 고를 수 있음 (왼쪽 체크박스 필터 대신 상품 위 드롭다운으로)
  const setFilterValue = (key, value) => {
    setSelected((prev) => ({ ...prev, [key]: value ? [value] : [] }))
    setCurrentPage(1)
  }

  if (status === 'loading') {
    return (
      <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress size={28} />
      </Box>
    )
  }

  return (
    <Box sx={{ minWidth: 0 }}>
      <Box ref={sentinelRef} />
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 2,
          width: isStuck ? '100vw' : 'auto',
          ml: isStuck ? 'calc(50% - 50vw)' : 0,
          bgcolor: isStuck ? '#fff' : 'transparent',
          boxShadow: isStuck ? '0 4px 16px rgba(17,24,39,0.06)' : 'none',
        }}
      >
        <Container
          maxWidth="lg"
          disableGutters={!isStuck}
          sx={{
            py: 1.5,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.25,
          }}
        >
          {filters.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
              {filters.map((filter) => (
                <FilterSelect
                  key={filter.key}
                  label={filter.label}
                  value={selected[filter.key]?.[0] ?? ''}
                  options={[{ value: '', label: filter.label }, ...filter.options]}
                  onChange={(event) => setFilterValue(filter.key, event.target.value)}
                  minWidth={110}
                />
              ))}
            </Box>
          )}

          {filters.some((filter) => (selected[filter.key]?.length ?? 0) > 0) && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
              <SelectedChips filters={filters} selected={selected} onToggle={(key) => setFilterValue(key, '')} />
            </Box>
          )}
        </Container>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mt: 3, mb: 1.5 }}>
        <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
          총 <Box component="strong" sx={{ color: 'text.primary' }}>{filtered.length}</Box>개 제품
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <SmallSelect label="정렬" value={sort} options={SORT_OPTIONS} onChange={(event) => setSort(event.target.value)} />
          <SmallSelect
            label="한 번에 보기"
            value={pageSize}
            options={PAGE_SIZE_OPTIONS.map((size) => ({ value: size, label: `${size}개씩 보기` }))}
            onChange={(event) => {
              setPageSize(Number(event.target.value))
              setCurrentPage(1)
            }}
          />
          <Box role="group" aria-label="보기 방식" sx={{ display: 'flex', border: LINE, borderRadius: 1, overflow: 'hidden' }}>
            {[
              { value: 'grid', label: '바둑판으로 보기', Icon: GridViewIcon },
              { value: 'list', label: '목록으로 보기', Icon: ViewListIcon },
            ].map(({ value, label, Icon }) => (
              <IconButton
                key={value}
                aria-label={label}
                aria-pressed={view === value}
                onClick={() => setView(value)}
                sx={{
                  p: 0.375,
                  borderRadius: 0,
                  bgcolor: view === value ? 'primary.main' : '#fff',
                  color: view === value ? '#fff' : 'text.secondary',
                  '&:hover': { bgcolor: view === value ? 'primary.dark' : '#F5F6F7' },
                }}
              >
                <Icon sx={{ fontSize: 18 }} />
              </IconButton>
            ))}
          </Box>
        </Box>
      </Box>

      {visible.length === 0 ? (
        <Box sx={{ py: 8, textAlign: 'center', border: LINE, borderRadius: 2, color: 'text.secondary', fontSize: '0.875rem' }}>
          조건에 맞는 제품이 없어요. 조건을 바꾸거나 초기화해 보세요.
        </Box>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: view === 'list' ? '1fr' : { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)' },
            gap: { xs: 1.5, md: 2 },
          }}
        >
          {visible.map((product) => (
            <ListProductCard key={product.id} product={product} view={view} />
          ))}
        </Box>
      )}

      {pageCount > 1 && (
        <Pagination
          count={pageCount}
          page={currentPage}
          onChange={(_, value) => setCurrentPage(value)}
          color="primary"
          shape="rounded"
          sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}
        />
      )}
    </Box>
  )
}

// 1차 분류 페이지: 그 아래 2차 분류 목록 + 전체 상품. 주소: #/categories/{1차 분류 번호}
// 홈 화면·상세 페이지 위쪽의 분류 카드를 누르면 여기로 옴
const CategoryGroupPage = ({ onHome }) => {
  const { sourceId } = useParams()
  const navigate = useNavigate()
  const level1 = MEGA_MENU_CATEGORIES.find((category) => category.sourceId === sourceId)
  const level2List = getLevel2Categories(sourceId)

  // 아래 '전체 상품' 영역에서 쓸, 이 1차 분류의 2차 분류 전체 상품을 한 번에 불러옴
  const { status: productsStatus, products: allProducts } = useCategoryGroupProducts(level2List.map((item) => item.id))

  // 2차 분류별 상품 코드 모음 (sourceItemId = 그 상품이 속한 2차 분류 번호). 실제 상품 데이터가 있는
  // 분류만 코드가 모이고, 없는 분류는 빈 배열이라 카드에서 상품 수 표시로 대신함
  const codesByItem = useMemo(
    () =>
      allProducts.reduce((acc, product) => {
        if (!product.sourceItemId) return acc
        acc[product.sourceItemId] = acc[product.sourceItemId] || []
        acc[product.sourceItemId].push(product.code)
        return acc
      }, {}),
    [allProducts],
  )

  usePageTitle(`${level1?.name ?? '분류'} | DMNS 덕명눈솔`)

  if (!level1) return <Navigate to="/" replace />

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

        {/* 제목: 주황 세로 바 + 1차 분류 이름 + 보조 설명(기본은 세부 분류 수, 분류별로 다른 문구를 쓰려면 TITLE_BADGE_BY_SOURCE_ID에 추가) */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: { xs: 2.5, md: 3 }, pb: 2, mb: 3, borderBottom: '1px solid #EEF0F2' }}>
          <Box component="span" sx={{ width: 6, height: 26, bgcolor: 'primary.main', flexShrink: 0 }} />
          <Typography variant="h2" component="h1" sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' } }}>
            {level1.name}
          </Typography>
          {level2List.length > 0 && (
            <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
              {TITLE_BADGE_BY_SOURCE_ID[sourceId] ?? `세부 분류 ${level2List.length}개`}
            </Typography>
          )}
        </Box>

        {level2List.length > 0 ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(5, 1fr)' },
              gap: { xs: 1.5, md: 2 },
            }}
          >
            {level2List.map((item) => {
              const Card = sourceId === ICON_SOURCE_ID ? IconGridCard : Level2Card
              return (
                <Card
                  key={item.id}
                  item={item}
                  onSelect={() => navigate(`/category/${item.id}`)}
                  displayName={
                    DEDUPE_WORD_BY_SOURCE_ID[sourceId] ? stripDuplicateWord(item.name, DEDUPE_WORD_BY_SOURCE_ID[sourceId]) : item.name
                  }
                  codes={codesByItem[item.id] ?? []}
                />
              )
            })}
          </Box>
        ) : (
          <Box sx={{ py: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, color: 'text.secondary', border: '1px solid #E5E7EB', borderRadius: 2 }}>
            <Inventory2OutlinedIcon sx={{ color: 'primary.main' }} />
            <Typography sx={{ fontWeight: 700, color: 'text.primary' }}>세부 분류를 준비하고 있어요</Typography>
            <Typography sx={{ fontSize: '0.875rem' }}>궁금한 상품은 대표전화 {COMPANY_INFO.tel}로 문의해 주세요.</Typography>
          </Box>
        )}

        {level2List.length > 0 && (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: { xs: 5, md: 6 }, pb: 2, mb: 3, borderBottom: '1px solid #EEF0F2' }}>
              <Box component="span" sx={{ width: 6, height: 26, bgcolor: 'primary.main', flexShrink: 0 }} />
              <Typography variant="h2" component="h1" sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' } }}>
                전체 상품
              </Typography>
            </Box>
            <GroupProductSection status={productsStatus} allProducts={allProducts} />
          </>
        )}
      </Container>
    </>
  )
}

export default CategoryGroupPage
