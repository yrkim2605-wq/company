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

// 캘리퍼스측정(30)·외측 마이크로미터(40)는 각 2차 분류의 mitutoyosquare.com 첫 상품 사진(600x600, 고화질)에서
// 조(jaw)·고정나사·팁 부분만 잘라 확대해 둔 사진이 있음 (assets/category/tip/{2차 분류 번호}.jpg,
// 2026-12-18 피드백으로 캘리퍼스측정 15장 추가 제작). 없는 분류는 getIconImage의 첫 상품 전체 사진으로 대신함
const TIP_IMAGES = import.meta.glob('../assets/category/tip/*.jpg', { eager: true, import: 'default' })
const getTipImage = (id) => TIP_IMAGES[`../assets/category/tip/${id}.jpg`] ?? null

// 디지매틱 토크조정(40h0)처럼 조 사진 하나로는 특징이 안 보이는 분류는, 조 사진 옆에 보조 사진을
// 하나 더 보여줌 (assets/category/tip2/{2차 분류 번호}.jpg). 40h0은 측정력 조정 장치 사진 추가 — 2026-12-18 피드백
const SECONDARY_TIP_IMAGES = import.meta.glob('../assets/category/tip2/*.jpg', { eager: true, import: 'default' })
const getSecondaryTipImage = (id) => SECONDARY_TIP_IMAGES[`../assets/category/tip2/${id}.jpg`] ?? null

// 홈 화면 1차 분류(측정장비·광학측정·캘리퍼스측정·외측마이크로미터·인디게이터측정·내측/보어측정·
// 높이/깊이측정·기준/규범측정)의 2차 분류는 그리드형 카드를 씀 (나머지 1차 분류는 기존 사진 아이콘 리스트형 그대로)
// 왼쪽 아이콘은 그 2차 분류에서 맨 처음 뜨는 상품의 실제 사진(mitutoyosquare.com 상품 사진, 대부분 600x600 고화질)을 씀.
// (기존 분류 표 사진(item.image)은 여러 상품이 한 장에 붙어 있어 저화질이라 쓰지 않음 — 2026-12-17 피드백)
const ICON_SOURCE_IDS = new Set(['10', '20', '30', '40', '50', '60', '70', '90'])
const FIRST_PRODUCT_IMAGES = import.meta.glob('../assets/product/list/*.jpg', { eager: true, import: 'default' })
const getFirstProductImage = (code) => FIRST_PRODUCT_IMAGES[`../assets/product/list/${code}.jpg`] ?? null

// 2차 분류 번호 → 그 분류에서 맨 처음 뜨는 상품의 코드 (public/data/categories/{분류번호}.json의 products[0].code)
// 빠진 분류는 기존 표 사진(item.image)으로 대신함: 상품이 아직 없는 분류(3030, 60e0) +
// 첫 상품 사진이 광고 배너이거나(3040, 5020) 기존 쇼핑몰에 사진이 아예 없는 분류(3070, 60i0) — 2026-12-17 확인
const ICON_FIRST_PRODUCT_CODE = {
  '1010': '357-305',
  '1020': '191-121',
  '1030': '355-701',
  '1040': '356-407',
  '1050': '363-109-30',
  '1060': 'QVTP Active 202',
  '1070': '218-361-11',
  '1080': '525-311-11',
  '1090': '178-161-11',
  '10a0': '178-560-11K',
  '10b0': '211-541',
  '10c0': '810-401',
  '10d0': '354890-SPH-82',
  '2010': '172-202',
  '2020': '176-866-10',
  '2030': '183-210',
  '3010': '500-205-30',
  '3020': '500-709-20',
  '3050': '505-730',
  '3060': '552-150-10',
  '3080': '160-127',
  '3090': '500-196-30',
  '30a0': '573-716-20',
  '30b0': '573-601-20',
  '30c0': '573-643-20',
  '30d0': '573-645-20',
  '30e0': '573-651-20',
  '30f0': '573-621-20',
  '30g0': '573-634-20',
  '30h0': '573-661-20',
  '30i0': '536-171',
  '4010': '293-100-20',
  '4020': '293-140-40',
  '4040': '340-251-30',
  '4050': '343-250-30',
  '4060': '422-230-30',
  '4070': '331-251-30',
  '4080': '342-451-20',
  '4090': '395-251-30',
  '40a0': '323-250-30',
  '40b0': '324-251-30',
  '40c0': '326-251-30',
  '40d0': '314-251-30',
  '40e0': '317-251-30',
  '40f0': '389-251-30',
  '40g0': '700-119-30',
  '40h0': '227-201-20',
  '40i0': '510-141',
  '40j0': '148-142-10',
  '40k0': '7850',
  '5010': '543-851K',
  '5030': '1044A',
  '5040': '2971AB',
  '5050': '170-102-12',
  '5060': '513-404-10A',
  '5070': '513-304-10H',
  '5080': '7010S-10',
  '5090': '547-401A',
  '50a0': '21AZB760',
  '6010': '511-211-20',
  '6020': '511-425-20',
  '6030': '511-766-20',
  '6040': '511-813-20',
  '6050': '526-173-21',
  '6060': '468-161',
  '6070': '368-001',
  '6080': '368-764',
  '6090': '568-959-10',
  '60a0': '345-250-30',
  '60b0': '337-301',
  '60c0': '133-143',
  '60d0': '177-220-SK',
  '60f0': '950-231',
  '60g0': '04AZA719',
  '60h0': '208066',
  '7010': '518-244',
  '7020': '570-501',
  '7030': '192-130',
  '7040': '506-207',
  '7050': '05GZA033',
  '7060': '547-211A',
  '7070': '329-250-30',
  '7080': '571-253-20',
  '7090': '571-254-20',
  '70a0': '900370',
  '9010': '516-596-60',
  '9020': '516-701-60',
  '9030': '611821-016',
  '9040': '516-438-10',
  '9050': '515-322',
  '9060': '184-102',
}
// 캘리퍼스측정(30)·외측마이크로미터(40)는 첫 상품 전체 사진 대신, 조(jaw)·고정나사·팁 부분만 잘라
// 확대한 사진(assets/category/tip/{2차 분류 번호}.jpg)이 있으면 그걸 먼저 씀 — 2026-12-18 피드백
const getIconImage = (id) => {
  const tipImage = getTipImage(id)
  if (tipImage) return tipImage
  const code = ICON_FIRST_PRODUCT_CODE[id]
  return code ? getFirstProductImage(code) : null
}

// 기본 아이콘 사진 높이(px). 외측(4050)·기어 이 두께(40b0)·나사(40c0)는 사진이 작게 느껴져 30% 더 키움(2026-12-17 피드백)
const BASE_ICON_IMAGE_HEIGHT = 79
// 표준외측·퀀터외측·합불판정은 크롭 여백이 작아 다른 아이콘보다 커 보여서 20% 축소 — 2026-12-18 피드백
// 다이얼 캘리퍼스(3050)도 원형 게이지가 다른 아이콘보다 커 보여서 20% 축소 — 2026-12-21 피드백
// 튜브(30h0)는 조 클로즈업 사진이 커 보여서 10% 축소 — 2026-12-21 피드백
const ICON_IMAGE_HEIGHT_OVERRIDE = { '4050': 103, '40b0': 103, '40c0': 103, '4010': 63, '4020': 63, '40i0': 63, '3050': 63, '30h0': 69 }
const getIconImageHeight = (id) => ICON_IMAGE_HEIGHT_OVERRIDE[id] ?? BASE_ICON_IMAGE_HEIGHT

// 마이크로미터 헤드(40j0)·악세서리(40k0)는 실제 사이트에 시리즈 번호 표시가 아예 없음(상품군이 너무 다양해서로
// 보임) — 자동 계산한 코드로 대신 채우지 않고 실제 사이트처럼 상품 수로 보여줌 — 2026-12-21 피드백
const ICON_CARD_NO_CODE_IDS = new Set(['40j0', '40k0'])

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

// 코드가 4개 이상이면 카드마다 몇 개까지 보이는지 들쭉날쭉하지 않도록 무조건 3개까지만 보여주고 '…'을 붙임.
// 3개 이하일 때는 실제 보이는 칸 너비(px)를 재서, 중간에 잘리지 않도록 온전히 들어가는 것까지만 넣고 '…'을 붙임
// (글자 수로 어림잡으면 카드 너비가 바뀔 때(화면 크기별 칸 수가 다름) 안 맞을 수 있어서 직접 캔버스로 글자 폭을 잼)
let measureCanvas = null
const fitSeriesCodeText = (codes, maxWidth, font) => {
  if (codes.length === 0) return ''
  const capped = codes.length >= 4 ? codes.slice(0, 3) : codes
  const suffix = codes.length >= 4 ? ' …' : ''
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

// 2차 분류별 시리즈 코드. 외측 마이크로미터(40)는 시안 '시안 1 사본 130.jpg'에 적힌 값을 그대로 옮김.
// 나머지(10·20·30·50·60·70·90)는 기존 사이트(mitutoyosquare.com)의 2차 분류 페이지를 직접 열어, 3차 분류
// 썸네일 아래 작게 쓰인 미쓰도요 공식 시리즈 번호를 그대로 옮김(2026-12-17 확인). 이 번호는 상품 코드로
// 자동 계산할 수 없음 — 사이트 이미지 안에 그림으로 박혀 있고, 상품 코드 앞자리와 다른 경우도 있음
// (예: '다이얼 스탠드/베이스'는 상품코드가 '7010S-10'인데 사이트엔 '7'로 표시). 번호가 아예 없는 분류는
// (CMM·화상측정기처럼 모델명으로만 구분되는 분류) 빈 채로 둬 카드에서 상품 수 표시로 대신함.
// 실제 상품 데이터로 계산한 코드(codesByItem)와는 다를 수 있음 — 이 카드는 사이트에서 본 텍스트를 그대로 보여줌.
// 다른 카드(SeriesCode)와 같은 규칙으로, 코드가 4개 이상이면 3개까지만 적고 '…'을 붙임)
// 디자인 피드백(2026-12-16)으로 표준외측(4010+4030)이 합쳐져서 그 코드도 합쳐 보여줌.
// 전용 마이크로미터(40g0→'기타')와 마이크로미터-기타제품(40k0→'악세서리')은 한때 한 칸으로 합쳐 보여줬다가
// 서로 다른 상품이 한 칸에 섞여 보이는 문제로 다시 나눠서, 각자 자기 분류의 코드만 보여줌 — 2026-12-17 피드백
// 외측 마이크로미터(40) 전체 코드는 2026-12-17에 실제 사이트(list-40xx)를 하나씩 다시 확인해서 바로잡음
// (순서가 바뀌었거나 일부 코드가 빠져 있던 값들이 있었음)
// 2026-12-21 재확인(list-40 그리드 캡처): 실제 사이트는 전부 오름차순으로 표시함 — 순서를 오름차순으로
// 맞추고, 빠졌던 코드(4060=122, 4090=295, 40i0=510) 추가. 40j0(마이크로미터 헤드)·40k0(마이크로미터-기타제품)는
// 실제 사이트에 번호 표시가 아예 없어 항목 자체를 제거(카드에서 상품 수 표시로 대신함)
const ICON_CARD_CODE_TEXT = {
  '4010': '102, 103, 193, 293',
  '4020': '293, 406',
  '4040': '104, 105, 340',
  '4050': '143, 343',
  '4060': '122, 422',
  '4070': '111, 331',
  '4080': '112, 142, 342',
  '4090': '115, 295, 395',
  '40a0': '123, 169, 323 …',
  '40b0': '124, 324',
  '40c0': '125, 126, 326',
  '40d0': '114, 314',
  '40e0': '117, 317',
  '40f0': '118, 119, 389',
  '40g0': '116, 146, 147',
  '40h0': '227',
  '40i0': '107, 113, 510, 523',
  '2030': '183',
  '3010': '500',
  '3020': '500',
  '3040': '530, 531, 532',
  '3050': '505',
  '3060': '552, 534',
  '3070': '550, 552',
  '3080': '160',
  '3090': '500, 530',
  '30a0': '573, 536',
  '30b0': '573, 536',
  '30c0': '573, 536',
  '30d0': '573, 536',
  '30e0': '573, 536',
  '30f0': '573, 536',
  '30g0': '573, 536',
  '30h0': '573, 536',
  '30i0': '536, 573',
  '5010': '2, 3, 1 …',
  '5020': '2, 3, 1',
  '5030': '1',
  '5040': '2, 1',
  '5050': '170, 521',
  '5060': '513',
  '5070': '513',
  '5080': '7, 215, 1 …',
  '5090': '547, 201',
  '6010': '511',
  '6020': '511',
  '6030': '511',
  '6040': '511',
  '6050': '526',
  '6060': '468',
  '6070': '368',
  '6080': '368',
  '6090': '568',
  '60a0': '345, 145',
  '60b0': '337, 137, 339 …',
  '60c0': '133',
  '60d0': '177',
  '60f0': '155, 154, 141 …',
  '7010': '518',
  '7020': '192, 570',
  '7030': '192',
  '7040': '506, 514',
  '7060': '547, 7',
  '7070': '329, 128, 129',
  '7080': '571, 527',
  '7090': '527, 571',
  '9010': '516',
  '9020': '516',
  '9040': '516',
  '9050': '515, 311, 182',
  '9060': '960, 967, 181 …',
}

// 외측 마이크로미터 전용 2차 분류 카드: 왼쪽은 선 아이콘, 세로 구분선 오른쪽은 이름+시리즈 코드 (가운데 정렬)
// (디자인팀 시안 '시안 1 사본 130.jpg' 기준: 칸 하나가 아이콘 칸 / 텍스트 칸으로 나뉜 표 모양)
const IconGridCard = ({ item, onSelect, displayName, codes }) => {
  const secondaryImage = getSecondaryTipImage(item.id)
  return (
  <ButtonBase
    onClick={onSelect}
    sx={{
      display: 'flex',
      alignItems: 'stretch',
      width: '100%',
      minWidth: 0,
      height: 84, // 고정 높이: 사진을 키워도 칸 크기 자체는 바뀌지 않도록 함(2026-12-17 피드백)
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
      {secondaryImage ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', height: getIconImageHeight(item.id), gap: 0.5 }}>
          <Box
            component="img"
            src={getIconImage(item.id) ?? item.image}
            alt=""
            sx={{ width: '100%', height: '50%', objectFit: 'contain' }}
          />
          <Box component="img" src={secondaryImage} alt="" sx={{ width: '100%', height: '50%', objectFit: 'contain' }} />
        </Box>
      ) : (
        <Box
          component="img"
          src={getIconImage(item.id) ?? item.image}
          alt=""
          sx={{ width: '100%', height: getIconImageHeight(item.id), objectFit: 'contain' }}
        />
      )}
    </Box>
    <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ flex: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 2 }}>
        <Typography className="item-name" sx={{ fontSize: '0.9375rem', fontWeight: 700, lineHeight: 1.4, wordBreak: 'keep-all' }}>
          {displayName}
        </Typography>
      </Box>
      <Box sx={{ flex: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 2, borderTop: '1px solid #EEF0F2' }}>
        {ICON_CARD_CODE_TEXT[item.id] ? (
          <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled' }}>{ICON_CARD_CODE_TEXT[item.id]}</Typography>
        ) : ICON_CARD_NO_CODE_IDS.has(item.id) ? (
          <Typography sx={{ fontSize: '0.75rem' }}>{'\u00A0'}</Typography>
        ) : codes.length > 0 ? (
          <SeriesCode codes={codes} />
        ) : (
          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
            {item.productCount > 0 ? `상품 ${item.productCount.toLocaleString()}개` : '상품 준비 중'}
          </Typography>
        )}
      </Box>
    </Box>
  </ButtonBase>
  )
}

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
              const Card = ICON_SOURCE_IDS.has(sourceId) ? IconGridCard : Level2Card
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
