import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Box, ButtonBase, CircularProgress, Container, IconButton, Pagination, Typography } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import GridViewIcon from '@mui/icons-material/GridView'
import ViewListIcon from '@mui/icons-material/ViewList'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import { BrandLabel } from '../components/category/FilterSidebar'
import ListProductCard from '../components/category/ListProductCard'
import CategoryCards from '../components/home/CategoryCards'
import SeriesCode from '../components/common/SeriesCode'
import SmallSelect from '../components/common/SmallSelect'
import { PAGE_SIZE_OPTIONS, SORT_OPTIONS } from '../constants/categoryList'
import { getIconImage, getSecondaryTipImage } from '../constants/categoryTipImages'
import { MEGA_MENU_CATEGORIES, getLevel2Categories } from '../constants/megaMenu'
import { BRANDS, COMPANY_INFO } from '../constants/siteData'
import useCategoryGroupProducts from '../hooks/useCategoryGroupProducts'
import usePageTitle from '../hooks/usePageTitle'
import { buildLevel2Columns } from '../utils/categoryPage'
import { getRangeText } from '../utils/productSpecs'

const LINE = '1px solid #D1D5DB'
const THUMB_SIZE = 64 // 2차 분류 카드 왼쪽 아이콘 크기

// 2차 분류 대표 사진(조·고정나사·팁 클로즈업) 관련 함수는 CategoryMegaMenu('전체 카테고리')와
// 같은 사진을 쓰도록 constants/categoryTipImages.js로 뺌

// 홈 화면 1차 분류(측정장비·광학측정·캘리퍼스측정·외측마이크로미터·인디게이터측정·내측/보어측정·
// 높이/깊이측정·기준/규범측정)의 2차 분류는 그리드형 카드를 씀 (나머지 1차 분류는 기존 사진 아이콘 리스트형 그대로)
// 왼쪽 아이콘은 그 2차 분류에서 맨 처음 뜨는 상품의 실제 사진(mitutoyosquare.com 상품 사진, 대부분 600x600 고화질)을 씀.
// (기존 분류 표 사진(item.image)은 여러 상품이 한 장에 붙어 있어 저화질이라 쓰지 않음 — 2026-12-17 피드백)
const ICON_SOURCE_IDS = new Set(['10', '20', '30', '40', '50', '60', '70', '90'])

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

// 제목 옆 보조 설명: 원래는 세부 분류 수('세부 분류 N개')를 보여줬는데, 모든 1차 분류에서
// '디지매틱+아날로그'로 통일함 (2026-12-21 피드백)
// 나사게이지(b0)는 디지매틱·아날로그 구분이 없는 상품이라 이 보조 설명 자체를 안 보여줌 — 사장님 피드백(2026-12-23)
// 핀/링/한계 게이지(c0)도 디지매틱(디지털) 제품이 없는 순수 기계식 게이지라 같은 이유로 안 보여줌(2026-12-24)
const TITLE_BADGE_TEXT = '디지매틱+아날로그'
const TITLE_BADGE_HIDDEN_SOURCE_IDS = new Set(['b0', 'c0'])
const getTitleBadgeText = (sourceId) => (TITLE_BADGE_HIDDEN_SOURCE_IDS.has(sourceId) ? '' : TITLE_BADGE_TEXT)

// 사진 없이 보여줄 1차 분류: 나사게이지(b0)는 2차 카드마다 사진이 그 분류를 잘 대표하지 못해서 뺌 — 사장님 피드백(2026-12-23)
// 핀/링/한계 게이지(c0)도 재질·용도로 쪼갠 가상 분류라 대표 사진이 없어서(소제목으로 묶는 표 레이아웃,
// b0와 같은 방식) 뺌 — 2026-12-24 피드백
const LEVEL2_IMAGE_HIDDEN_SOURCE_IDS = new Set(['b0', 'c0'])

// 시리즈 코드·상품 수 보조 설명을 아예 안 보여줄 1차 분류: 나사게이지(b0, SHS)는 2차 카드에
// 그 줄 자체를 넣지 말라는 사장님 피드백(2026-12-23) — 다른 1차 분류는 그대로 둠
// 핀/링/한계 게이지(c0)도 같은 이유로 빼 달라는 피드백(2026-12-24)
const LEVEL2_META_HIDDEN_SOURCE_IDS = new Set(['b0', 'c0'])

// 2차 분류 카드 1장 (누르면 그 2차 분류 페이지로): 왼쪽 아이콘(팁 사진 있으면 그걸, 없으면 기존 대표 사진)
// + 오른쪽에 이름과, 그 분류 상품 코드를 알면 시리즈 코드를, 모르면 상품 수를 보조 정보로 보여줌
// 모든 1차 분류가 같은 모양을 씀 (예전엔 외측마이크로미터만 이 모양이었는데 다른 분류와 통일함)
// 나사게이지(b0, SHS)는 시리즈 코드도 상품 수도 보여주지 말라는 사장님 피드백(2026-12-23)으로 showMeta=false 전달.
// 사진도 보조 설명도 없는 칸(나사게이지)은 이름 한 줄만 남아 기존 높이(84)가 과하게 비어 보여서, 그때만
// 카드를 낮춤 — 미터·관용 데이퍼·관용 평행까지 소제목으로 묶으면서 줄 수가 늘어나 화면 아래쪽(특수·한계
// 게이지)이 화면 밖으로 밀려난다는 지적(2026-12-23)으로 한 번 더 낮춤(52→44)
// 내측/보어 측정(60) 세부 분류 사진 확대·크롭 설정 — 사진 파일을 직접 잘라내지 말고 화면에서만
// background-size·position으로 확대/크롭해 달라는 피드백(2026-12-28)으로, 기본값(20% 확대·가운데)
// 외에 따로 더 키우거나(보어매틱세트 헤드일체형) 사진 아래 상품코드 글자를 가려야 하는(디지매틱세트
// 둘) 칸만 여기서 따로 지정함
const IMAGE_ZOOM_OVERRIDE = {
  // 사진 아래 여백 없이 네모칸 바닥에 붙어 보인다는 피드백(2026-12-28)으로, 실제 사진 픽셀을
  // 찍어서 상자 내용물이 끝나는 지점·상품코드 글자가 시작하는 지점을 다시 재서 위치·크기를 맞춤
  '6060-headset': { size: '156%', position: 'center 40%' },
  '6060-headsep': { size: '162%', position: 'center 39%' },
  // 칸을 양옆으로 넓혀 사진을 키웠더니 오른쪽 텍스트 칸이 좁아져 글자가 작아 보인다는
  // 피드백(2026-12-29)으로, 칸은 원래 정사각형으로 되돌리고 사진만 20% 축소(150%→120%)
  '6090-headset': { size: '145%', position: 'center' },
  '6090-headsep': { size: '140%', position: 'center' },
  '6070-eco-set': { size: '150%', position: 'center' },
  // 세로로 돌린 디지매틱(468-161-vert) 사진은 세워진 공구가 사진 위아래 거의 끝까지 차 있어서,
  // 기본값(120%)만큼 확대하면 위아래 여백이 없어져 붙어 보임 — 확대하지 않고 원본 그대로 보여줘야
  // 위아래 여백이 생김
  '6060-tip': { size: '100%', position: 'center' },
  // 보어매틱(TiN팁,스냅식) 사진을 30% 더 키워 달라는 피드백(2026-12-28)
  '6090-tip': { size: '150%', position: 'center' },
  // 177-셋팅링·마스터링-(+)공차는 여러 상품이 한 사진에 같이 있던 걸 제일 큰 상품 하나만 꽉 차게
  // 미리 크롭해 둔 전용 파일(177-300-crop·177-220-SK-crop)이라 여유 여백이 거의 없음 — 기본값(120%)
  // 만큼 더 확대하면 링 자체가 칸 밖으로 잘려 보여서, 추가 확대 없이 원본(크롭본) 그대로 보여줌
  '6060-setting': { size: '100%', position: 'center' },
  '6090-mastering': { size: '100%', position: 'center' },
}

const Level2Card = ({ item, onSelect, displayName, codes, range, showImage = true, showMeta = true }) => {
  const compact = !showImage && !showMeta
  // fullRow 카드(사진이 있는 내측/보어 측정(60) 세부 분류)는 사장님 레퍼런스처럼 이미지·이름·스펙 사이에
  // 칸 구분선이 있는 표 모양으로 보여 달라는 피드백(2026-12-28)
  const divided = Boolean(item.fullRow)
  const hasImage = showImage && Boolean(getIconImage(item.id) ?? item.image)

  if (divided) {
    // 사장님 레퍼런스 칸 글자 그대로: seriesLabel(468·568)이나 featureLabel(368·145/345) 둘 중 있는
    // 걸 이름 밑 줄로, 그 아래 전체 측정범위(range)를 보여줌. 상품 코드는 레퍼런스에 없어서 안 보여줌
    // (showMeta·codes 무시). 가로 구분선이 이미지 칸까지 안 이어지고 끊겨 보인다는 피드백(2026-12-28)
    // 으로, 텍스트 칸 안에서만 선을 긋던 방식 대신 grid로 이미지·텍스트를 한 표로 묶어서 가로선이
    // 칸 전체 너비를 가로지르게 함(이미지는 세로로 전체 줄에 걸쳐 하나만, rowSpan으로 차지)
    const lines = [item.seriesLabel ?? displayName, item.seriesLabel ? displayName : item.featureLabel, range].filter(Boolean)
    // 이미지를 30% 더 크게(2026-12-28 피드백) — 이 칸(내측/보어 측정(60))에만 적용, 다른 카드의
    // THUMB_SIZE는 그대로 둠. 네모칸(이미지 칸 자체) 크기는 안 바뀌고 사진만 더 키워 달라는
    // 피드백(2026-12-28)으로, 칸 크기(dividedThumbSize)는 고정. 사진 파일을 직접 잘라내는 방식은
    // 싫다는 피드백(2026-12-28, 디지매틱세트 건)으로, <img>를 확대해 overflow:hidden으로 자르던
    // 방식 대신 배경 이미지(background-size·position)로 바꿔 원본 파일은 그대로 두고 화면에서만
    // 확대/크롭함 — 사진 아래 상품코드 글자가 찍힌 경우도 이 방식으로 화면에서만 가려서 보여줌
    const dividedThumbSize = Math.round(THUMB_SIZE * 1.3)
    const imgZoom = IMAGE_ZOOM_OVERRIDE[item.id] ?? { size: '120%', position: 'center' }
    return (
      <ButtonBase
        onClick={onSelect}
        sx={{
          display: 'grid',
          gridTemplateColumns: hasImage ? `${dividedThumbSize + 32}px 1fr` : '1fr',
          // MUI ButtonBase 기본값(align-items:center)이 grid에도 남아서, 이미지 칸 세로 구분선이
          // 카드 전체 높이까지 안 닿고 가운데만 짧게 보이는 문제가 있어 stretch로 덮어씀
          alignItems: 'stretch',
          width: '100%',
          minWidth: 0,
          border: '1px solid #E5E7EB',
          borderRadius: 1,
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
        {hasImage && (
          <Box
            sx={{
              gridColumn: 1,
              gridRow: `1 / span ${lines.length}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              px: 1.5,
              borderRight: '1px solid #E5E7EB',
            }}
          >
            <Box
              role="img"
              aria-label=""
              sx={{
                width: dividedThumbSize,
                height: dividedThumbSize,
                borderRadius: 1.5,
                bgcolor: '#fff',
                backgroundImage: `url(${getIconImage(item.id) ?? item.image})`,
                backgroundSize: imgZoom.size,
                backgroundPosition: imgZoom.position,
                backgroundRepeat: 'no-repeat',
              }}
            />
          </Box>
        )}
        {lines.map((text, index) => (
          <Box
            key={index}
            sx={{
              gridColumn: hasImage ? 2 : 1,
              gridRow: index + 1,
              display: 'flex',
              alignItems: 'center',
              px: 0.75,
              py: 0.5,
            }}
          >
            <Typography
              className={index === 0 ? 'item-name' : undefined}
              sx={{
                // '마스터링-(+)공차'처럼 글자가 긴 1번째 줄이 한 줄에 안 들어가고 줄바꿈돼 칸 높이가
                // 달라지는 문제로, 폭을 넓히는 대신 글자를 살짝 줄여 맞춤(2026-12-28 피드백) — 칸(네모칸)
                // 크기는 그대로 두고 사진만 확대해 달라는 피드백으로 글자 칸 폭은 안 바뀌어 그대로 둠
                // 글자가 너무 굵고 1번째 줄만 색이 달라서 눈에 띈다는 피드백(2026-12-28)으로
                // 굵기를 낮추고 전부 검은색으로 통일
                fontSize: '0.8125rem',
                fontWeight: index === 0 ? 600 : 400,
                color: '#000',
                lineHeight: 1.4,
                wordBreak: 'keep-all',
              }}
            >
              {text}
            </Typography>
          </Box>
        ))}
        {/* 줄 사이 가로 구분선: 이미지 칸까지 넘어가지 않고 텍스트 칸 너비(끝까지)만 꽉 채움 — 패딩
            때문에 양 끝이 뜨지 않게 선은 텍스트 칸 자체에, 글자는 그 안쪽에 따로 패딩을 둬서 맞춤 */}
        {lines.slice(0, -1).map((_, index) => (
          <Box
            key={`divider-${index}`}
            sx={{ gridColumn: hasImage ? 2 : 1, gridRow: index + 1, alignSelf: 'end', borderBottom: '1px solid #EEF0F2' }}
          />
        ))}
      </ButtonBase>
    )
  }

  return (
    <ButtonBase
      onClick={onSelect}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: compact ? 'center' : 'flex-start',
        gap: 2,
        width: '100%',
        minWidth: 0,
        // compact(특수의 1급·3급·GO·NO 등)는 세부 카테고리(SplitLabelCard, 32px)와 높이를 맞춤 — 2026-12-24 피드백
        minHeight: compact ? 32 : 84,
        px: 2,
        py: compact ? 0 : 1.5,
        border: '1px solid #E5E7EB',
        borderRadius: 1,
        bgcolor: '#fff',
        textAlign: compact ? 'center' : 'left',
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
      {hasImage && (
        <Box
          component="img"
          src={getIconImage(item.id) ?? item.image}
          alt=""
          sx={{ width: THUMB_SIZE, height: THUMB_SIZE, flexShrink: 0, objectFit: 'contain', borderRadius: 1.5, bgcolor: '#fff' }}
        />
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography className="item-name" sx={{ fontSize: '0.9375rem', fontWeight: 700, lineHeight: 1.4, wordBreak: 'keep-all' }}>
          {displayName}
        </Typography>
        {showMeta &&
          (codes.length > 0 ? (
            <SeriesCode codes={codes} sx={{ mt: 0.25 }} />
          ) : (
            <Typography sx={{ mt: 0.25, fontSize: '0.75rem', color: 'text.secondary' }}>
              {item.productCount > 0 ? `상품 ${item.productCount.toLocaleString()}개` : '상품 준비 중'}
            </Typography>
          ))}
      </Box>
    </ButtonBase>
  )
}

// 소제목(미터) 밑에서 한 분류(M)가 용도별로 더 나뉠 때 쓰는 카드: 세로 구분선으로 둘로 나눠
// 왼쪽엔 분류 이름(M), 오른쪽엔 용도(플러그/링)를 같이 보여줌 — 사장님 의견으로 한 번 바꿨다가
// '그 전 버전(PT 플러그/PT 링)으로 되돌려 달라는 피드백(2026-12-24)으로 복원
// 짝을 이루는 카드들(M|플러그/M|링, NPSM|플러그 등) 사이에서 분류 이름 칸 너비를 통일하는 값.
// 'M(ISO)'처럼 가장 긴 분류 이름(58px)에 맞춰, 'G'처럼 짧은 이름이 있어도 '플러그'/'링' 텍스트가
// 항상 같은 x 위치에서 시작하게 함 — 2026-12-24 피드백("플러그끼리 위치가 통일됐으면")
const SPLIT_FAMILY_WIDTH = 58

const SplitLabelCard = ({ item, onSelect, splitLabel, familyWidth }) => (
  <ButtonBase
    onClick={onSelect}
    sx={{
      display: 'flex',
      alignItems: 'stretch',
      width: '100%',
      // 세부 카테고리(UNC·UNF 등) 카드 세로 길이를 살짝 줄임(38 → 32) — 2026-12-24 피드백
      minHeight: 32,
      border: '1px solid #E5E7EB',
      borderRadius: 1,
      bgcolor: '#fff',
      overflow: 'hidden',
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
    {/* 헬리코일처럼 글자가 4자인 한글 분류명이 좁은 칸에서 한 글자씩 세로로 끊겨 보여서(2026-12-24 피드백)
        줄바꿈 없이 한 줄에 쓰이게 함 */}
    {/* M이 플러그/링보다 흐려서 위계가 반대로 보인다는 피드백(2026-12-24) — 분류 이름(M)이 더 중요한
        정보라 진하게, 용도(플러그/링)는 흐리게 바꿈 */}
    {/* 비율(34%→42%)을 고정하면 'M(ISO)'처럼 긴 이름은 칸보다 글자가 더 넓어져 패딩 없이 테두리에
        닿아 보임(2026-12-24 피드백) — 비율 대신 글자 길이만큼만 차지하게(auto) 바꿔 항상 여백이 남게 함.
        단 짝이 있는 카드(familyWidth 전달됨)는 모두 같은 고정 너비로 맞춰 '플러그'가 같은 위치에서
        시작하게 함 */}
    {/* 헬리코일처럼 바로 위 소제목과 이름이 같아 카드 안에 또 쓰면 중복일 때(hideFamily)는
        이 칸 자체를 안 그림 — 2026-12-24 피드백 */}
    {!splitLabel.hideFamily && (
      <Box sx={{ flex: familyWidth ? `0 0 ${familyWidth}px` : '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', px: 0.5 }}>
        {/* 'M(ISO)'·'헬리코일'은 가운데 정렬해도 살짝 왼쪽으로 치우쳐 보임(2026-12-24 피드백) —
            레이아웃에 영향 없는 translateX로 아주 살짝만 오른쪽으로 옮김 */}
        <Typography
          className="item-name"
          sx={{
            fontSize: '0.9375rem',
            fontWeight: 700,
            lineHeight: 1.4,
            whiteSpace: 'nowrap',
            transform: ['M(ISO)', '헬리코일'].includes(splitLabel.family) ? 'translateX(2px)' : 'none',
          }}
        >
          {splitLabel.family}
        </Typography>
      </Box>
    )}
    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 0.5 }}>
      {/* '플러그'/'링'이 가운데보다 오른쪽에 치우쳐 보인다는 피드백(2026-12-24) — 레이아웃에 영향
          없는 translateX로 아주 살짝만 왼쪽으로 옮김 */}
      <Typography sx={{ fontSize: '0.8125rem', fontWeight: 500, color: 'text.secondary', lineHeight: 1.4, wordBreak: 'keep-all', transform: 'translateX(-2px)' }}>
        {splitLabel.part}
      </Typography>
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
  '40a0': '123, 169, 323, 369',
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
  '7050': '클램프, 스트라이버, 기타',
  '7060': '7, 547',
  '7070': '128, 129, 329',
  '7080': '527, 571',
  '7090': '527, 571',
  '70a0': '노기스',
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
      border: '1px solid #D1D5DB', // 이미지 있는 1차 분류 카드 테두리를 살짝 더 진하게 — 2026-12-23 피드백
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
          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{ICON_CARD_CODE_TEXT[item.id]}</Typography>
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

// 2차 분류 카드 그리드의 공통 칸 수 (소제목으로 묶이지 않는 1차 분류가 쓰는 기존 그리드)
const LEVEL2_GRID_COLUMNS = { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(5, 1fr)' }

// 소제목을 카드들 틈에 끼워 넣으니 눈에 안 띈다는 지적(2026-12-23) 이후, 사장님이 참고 이미지(SHS 2차
// 카테고리 예시.png)로 원하는 배치를 보여줌: 표 형태로 각 그룹이 한 행을 이루고, 왼쪽에 소제목 칸을
// 따로 두고, 오른쪽에 그 그룹의 카드들을 한 줄로 나열. 전체를 테두리 상자로 감싸고 행 사이는 구분선으로
// 나눔 — 참고 이미지의 주황 막대는 빼고, 배경도 회색 톤이 더 자연스럽다는 피드백(2026-12-23)으로 바꿈
// 소제목(미터/관용 데이퍼 등)을 맨 위 한 줄에 나란히 두고, 그 밑에 각 소제목의 세부 카드를 세로로
// 쌓는 '열(column)' 배치로 바꿈 — 가로로 5묶음이 늘어서 있던 걸 세로로 바꿔 달라는 피드백(2026-12-24)
// 칸 너비가 내용(글자 길이)에 따라 들쭉날쭉해 보여서(2026-12-24 피드백) flex 대신 grid로 바꿔
// 열 너비를 항상 똑같이 나눔
// splitLabel.family가 같은 카드가 연달아 있으면(M|플러그, M|링) 한 줄에 묶고, 그 외엔 한 칸씩 묶어
// 줄 단위 목록으로 바꿈 — 2026-12-24 피드백. 'PT 플러그/PT 링' 버전으로 되돌려 달라는 피드백(2026-12-24)
// 으로, 분류 이름을 왼쪽에 한 번만 쓰던 방식(buildFamilyRows)은 빼고 이 짝짓기 방식으로 복원
// 같은 그룹 안에 플러그/링 짝이 하나라도 있으면(관용 평행의 PF 등), 짝이 없는 카드(NPSM·NPSF — 링이
// 없음)도 왼쪽 칸에만 놓고 오른쪽은 빈 칸으로 둬서 폭을 맞춤 — 2026-12-24 피드백.
// splitLabel이 아예 없는 카드끼리도(특수의 1급·3급, GO·NO) 둘씩 한 줄에 묶어 달라는 피드백(2026-12-24)
// 으로, splitLabel 없는 카드도 순서대로 둘씩 짝지음
const groupItemRows = (items) => {
  const rows = []
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i]
    const next = items[i + 1]
    const sameFamily = item.splitLabel && next?.splitLabel && item.splitLabel.family === next.splitLabel.family
    // fullRow(이미지가 있는 내측/보어 측정(60) 세부 분류처럼 한 줄에 하나씩만 보여 달라는 피드백,
    // 2026-12-28)가 붙은 카드는 둘씩 짝짓지 않음
    const bothPlain = !item.splitLabel && !next?.splitLabel && next && !item.fullRow && !next?.fullRow
    if (sameFamily || bothPlain) {
      rows.push([item, next])
      i += 1
    } else {
      rows.push([item])
    }
  }
  // 같은 그룹 안에 짝(플러그/링 둘 다 있는 카드)이 하나라도 있을 때만, 짝이 없는 카드도 왼쪽 절반
  // 폭으로 맞춤(NPSM·NPSF). 헬리코일처럼 그룹에 혼자뿐이면 맞춰야 할 짝이 없고, 글자도 많아 비좁아
  // 보이므로 전체 폭 그대로 둠 — 2026-12-24 피드백
  const hasPairedRow = rows.some((row) => row.length === 2)
  return hasPairedRow ? rows.map((row) => (row.length === 1 ? [row[0], null] : row)) : rows
}

// 소제목(그룹) 하나를 그 밑의 카드들과 함께 보여줌. 한 칸(열) 안에 소제목이 여러 개 쌓일 수 있어서
// (유니파이-ANSI 밑에 유니파이-MIL처럼, columnGroup이 같은 경우) Level2GroupColumns에서 블록 단위로 씀
const Level2GroupBlock = ({ block, renderCard, forceLight = false }) => {
  // 내측/보어 측정(60) 소제목 칸: 배경이 너무 진하다는 사장님 피드백(2026-12-28)으로 밝은 슬레이트
  // 회색(그래도 진하다고 해서 한 번 더 연하게)으로 바꿈 — 배경이 밝아져서 흰 글자 대신 얇은 검은
  // 글자로 바꿔 달라는 피드백까지 반영. 나사게이지(SHS, b0)·SK 핀/링/한계 게이지(c0)도 같은
  // 밝은 회색으로 통일해 달라는 피드백(2026-12-29)으로 forceLight 추가(그 전엔 진한 남색·흰 글자였음)
  const isLight = forceLight || block.items.some((item) => item.fullRow || item.isPlaceholder)
  return (
  <Box sx={{ minWidth: 0 }}>
    {/* 소제목 칸 너비가 글자 길이에 맞춰 제각각이라(2026-12-24 피드백, 카드 가로 길이와 안 맞음)
        inline-flex 대신 카드와 같은 열 너비(100%)로 맞춤 */}
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        px: 2,
        py: 1.5,
        mb: 1.5,
        borderRadius: 1,
        // 여전히 진하다는 피드백(2026-12-28)으로 훨씬 더 연한 회색으로 바꿈
        bgcolor: isLight ? '#E2E8F0' : '#1E293B',
      }}
    >
      <Typography sx={{ fontSize: '0.9375rem', fontWeight: isLight ? 500 : 700, color: isLight ? '#000' : '#fff', lineHeight: 1.4, wordBreak: 'keep-all' }}>
        {block.label}
      </Typography>
    </Box>
    {/* M|플러그·M|링처럼 같은 분류(family)가 용도별로 나뉜 카드 둘은 세로로 쌓지 않고 한 줄에
        나란히 보여줌(2026-12-24 피드백) — 그 외 카드는 그대로 한 줄씩 */}
    {/* 카드 줄이 위 소제목 칸과 가로 폭이 똑같아서 딱 붙어 보인다는 피드백(2026-12-24) —
        양옆에 살짝 여백을 줘서 소제목보다 안쪽에 들어와 보이게 함 */}
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        // fullRow 카드(내측/보어 측정(60) 세부 분류, 사진 있는 카드)는 칸 사이 간격을 조금 더 넓게
        // — 2026-12-28 피드백. 그 외(나사게이지·SK 핀/링/한계 게이지)는 기존 간격 그대로
        gap: block.items.some((item) => item.fullRow) ? 1.5 : 1,
        minWidth: 0,
        px: 1,
      }}
    >
      {groupItemRows(block.items).map((row, rowIndex) => (
        // 'M 플러그'·'M 링' 두 카드가 거의 붙어 있어 보여서(2026-12-24 피드백) 간격을 넓힘 —
        // 단 'M(ISO)'처럼 분류 이름이 긴 카드는 간격(16px)+안쪽 패딩까지 합치면 글자가 들어갈
        // 자리가 모자라 테두리에 패딩 없이 닿아 보였음(2026-12-24 피드백) — 간격을 12px로 살짝
        // 줄여 글자가 항상 들어갈 자리를 확보
        <Box key={row[0]?.id ?? rowIndex} sx={{ display: 'flex', gap: 1.5 }}>
          {row.map((item, itemIndex) => (
            <Box key={item?.id ?? `empty-${rowIndex}-${itemIndex}`} sx={{ flex: 1, minWidth: 0 }}>
              {item ? renderCard(item, row.length === 2 ? SPLIT_FAMILY_WIDTH : undefined) : null}
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  </Box>
  )
}

// columns: buildLevel2Columns가 만든 [{ key, blocks: [{ label, items }] }]. 칸(열)은 columnGroup(없으면
// groupLabel) 기준으로 나뉘고, 한 칸 안에서는 소제목(label)이 다른 블록이라도 위아래로 쌓임 —
// 유니파이-MIL을 유니파이-ANSI 옆이 아니라 밑에 쌓아 달라는 피드백(2026-12-24)으로 groups 대신 columns 사용
// edgeToEdge: 내측/보어 측정(60)은 칸 양 끝(홀 테스터(468)·보어 게이지(511))이 위 제목줄의 회색 선과
// 같은 선에서 시작·끝나야 한다는 피드백(2026-12-28)으로 좌우 패딩을 뺌. 나사게이지(b0)·SK 핀/링/한계
// 게이지(c0)는 기존 좌우 여백을 그대로 둠(이미 승인된 디자인이라 영향 안 주려고 둘만 분기)
const Level2GroupColumns = ({ columns, renderCard, edgeToEdge = false, forceLight = false }) => (
  <Box
    sx={{
      // 소제목 줄(미터·관용 데이퍼 등)을 위로 살짝 당김(위쪽 여백만 줄임) — 2026-12-24 피드백
      pt: { xs: 0.5, md: 0.75 },
      px: edgeToEdge ? 0 : { xs: 1.5, md: 2 },
      pb: { xs: 1.5, md: 2 },
      display: 'grid',
      // minmax(0, 1fr): 카드 안 코드 글자가 길어서(관용 평행의 'NPSM'/'NPSF' 등) 칸이 밀리는 일 없이
      // 모든 열 너비를 정확히 똑같이 나눔(2026-12-24 피드백)
      gridTemplateColumns: {
        xs: '1fr',
        sm: `repeat(${Math.min(3, columns.length)}, minmax(0, 1fr))`,
        md: `repeat(${columns.length}, minmax(0, 1fr))`,
      },
      gap: { xs: 2, md: 3 },
    }}
  >
    {columns.map((column, index) => (
      <Box key={column.key ?? index} sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
        {column.blocks.map((block, blockIndex) => (
          <Level2GroupBlock key={block.label ?? blockIndex} block={block} renderCard={renderCard} forceLight={forceLight} />
        ))}
      </Box>
    ))}
  </Box>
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
  // 선택지가 2개 이상 있어야 실제로 걸러볼 수 있어서(1개뿐이면 고를 게 없는 필터가 됨 — 나사게이지는
  // 제조사가 SHS 하나뿐, 방수·출력도 전부 미방수/미출력 하나뿐이라 지금껏 이 세 필터가 무의미했음),
  // 그럴 때만 필터로 보여줌 — 2026-12-24 피드백으로 나사게이지에 실제로 값이 갈리는 정도(규격)·재고를 더함
  const filters = useMemo(() => {
    const brands = [...new Set(allProducts.map((product) => product.brand).filter(Boolean))]
    const brandFilter = {
      key: 'brand',
      label: '제조사',
      options: brands.map((brand) => ({ value: brand, label: BRANDS.find((item) => item.id === brand)?.name ?? brand, logo: brand })),
    }
    const stocks = [...new Set(allProducts.map((product) => product.stock).filter(Boolean))]
    const stockFilter = {
      key: 'stock',
      label: '재고',
      options: stocks.map((stock) => ({ value: stock, label: stock })),
    }
    const accuracies = [...new Set(allProducts.map((product) => product.accuracy).filter((value) => value && value !== '-'))]
    // 정도(규격)가 12개 넘게 갈리면(예: 핀/링/한계게이지는 지름별 공차라 거의 다 다른 값이라 29개) 드롭다운이
    // 오히려 복잡해지므로 2~12개로 적당히 갈릴 때만 필터로 보여줌 — 2026-12-24
    const accuracyFilter = {
      key: 'accuracy',
      label: '정도',
      options: accuracies.length <= 12 ? accuracies.sort().map((value) => ({ value, label: value })) : [],
    }
    const staticFilters = Object.entries(STATIC_FILTER_DEFS).map(([key, def]) => ({
      key,
      label: def.label,
      options: def.options.filter((option) => allProducts.some((product) => product[key] === option.value)),
    }))
    return [brandFilter, stockFilter, accuracyFilter, ...staticFilters].filter((filter) => filter.options.length >= 2)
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
const CategoryGroupPage = () => {
  const { sourceId } = useParams()
  const navigate = useNavigate()
  const level1 = MEGA_MENU_CATEGORIES.find((category) => category.sourceId === sourceId)
  const level2List = getLevel2Categories(sourceId)

  // 아래 '전체 상품' 영역에서 쓸, 이 1차 분류의 2차 분류 전체 상품을 한 번에 불러옴. 자리만 있는
  // 빈 칸(isPlaceholder)은 실제 상품 데이터가 없어서 뺌(괜히 404 요청만 생김)
  const { status: productsStatus, products: allProducts } = useCategoryGroupProducts(
    level2List.filter((item) => !item.isPlaceholder).map((item) => item.id),
  )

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

  // fullRow 카드(내측/보어 측정(60) 세부 분류)에 사장님 레퍼런스처럼 전체 측정범위(예: '6~300mm')를
  // 보여주기 위해, 2차 분류별로 상품을 묶어 둠 — 2026-12-28 피드백
  const productsByItem = useMemo(
    () =>
      allProducts.reduce((acc, product) => {
        if (!product.sourceItemId) return acc
        acc[product.sourceItemId] = acc[product.sourceItemId] || []
        acc[product.sourceItemId].push(product)
        return acc
      }, {}),
    [allProducts],
  )
  const rangeByItem = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(productsByItem).map(([id, products]) => [id, getRangeText(products)]),
      ),
    [productsByItem],
  )

  usePageTitle(`${level1?.name ?? '분류'} | DMNS 덕명눈솔`)

  if (!level1) return <Navigate to="/" replace />

  return (
    <>
      <CategoryCards selectedId={level1.categoryId} />
      <Container maxWidth="lg" sx={{ pt: { xs: 1, md: 2 }, pb: { xs: 6, md: 10 } }}>
        {/* 경로 칸(HOME > 1차 분류)은 일단 2차 목록 페이지에서만 뺌(2026-12-24 피드백).
            상세 페이지·3차 분류 페이지(CategoryProductPage·CategoryListPage)의 경로 칸은 그대로 둠 */}
        {/* 제목: 주황 세로 바 + 1차 분류 이름 + 보조 설명(TITLE_BADGE_TEXT) */}
        {/* 나사게이지(b0)는 소제목이 많아져 전체 세로 길이가 길어져서, 위쪽 여백을 줄여 그만큼 끌어올림 — 2026-12-23 피드백.
            밑 여백(mb)도 미터·관용 데이퍼 등 소제목 줄을 위로 살짝 당기려고 추가로 줄임 — 2026-12-24 피드백 */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: sourceId === 'b0' ? { xs: 1.5, md: 2 } : { xs: 2.5, md: 3 }, pb: sourceId === 'b0' ? 1.5 : 2, mb: sourceId === 'b0' ? 1.25 : 3, borderBottom: '1px solid #EEF0F2' }}>
          <Box component="span" sx={{ width: 6, height: 26, bgcolor: 'primary.main', flexShrink: 0 }} />
          <Typography variant="h2" component="h1" sx={{ fontSize: { xs: '1.25rem', md: '1.5rem' } }}>
            {level1.name}
          </Typography>
          {level2List.length > 0 && getTitleBadgeText(sourceId) && (
            <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>{getTitleBadgeText(sourceId)}</Typography>
          )}
        </Box>

        {level2List.length > 0 ? (
          (() => {
            // 소제목(groupLabel)으로 묶인 표 배치(Level2GroupColumns)는 칸 폭이 좁아서, 사진이 큰
            // IconGridCard 대신 항상 얇은 Level2Card를 씀 — 내측/보어 측정(60)처럼 사진 그리드로 쓰던
            // 1차 분류(ICON_SOURCE_IDS)에 나중에 소제목 묶음 2차 분류를 섞어 넣을 때를 위한 처리
            // (2026-12-28, 내측/보어 측정 재구성 때 카드가 다 찌그러져 보이는 문제로 추가)
            const isGroupedLayout = level2List.some((item) => item.groupLabel)
            const renderCard = (item, familyWidth) => {
              // 짝 자리를 맞추려고 넣은 완전히 빈 칸(헬리코일 '링' 자리 등) — 테두리도 글자도 없이
              // 그냥 비워 둠 — 2026-12-24 피드백
              if (item.isBlank) return null
              // 자리만 있는 빈 칸(실제 분류 없이 소제목만 남겨둔 것, 예: 나사게이지의 '특수') — 누를 수
              // 없고 준비 중이라는 것만 알 수 있게 점선 테두리로 표시 — 2026-12-24 피드백
              if (item.isPlaceholder) {
                return (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '100%',
                      minHeight: 32,
                      border: '1px dashed #D1D5DB',
                      borderRadius: 1,
                      color: 'text.secondary',
                    }}
                  >
                    <Typography sx={{ fontSize: '0.8125rem' }}>준비 중</Typography>
                  </Box>
                )
              }
              if (item.splitLabel) {
                return (
                  <SplitLabelCard
                    item={item}
                    onSelect={() => navigate(`/category/${item.id}`)}
                    splitLabel={item.splitLabel}
                    familyWidth={familyWidth}
                  />
                )
              }
              const Card = !isGroupedLayout && ICON_SOURCE_IDS.has(sourceId) ? IconGridCard : Level2Card
              return (
                <Card
                  item={item}
                  onSelect={() => navigate(`/category/${item.id}`)}
                  displayName={
                    DEDUPE_WORD_BY_SOURCE_ID[sourceId] ? stripDuplicateWord(item.name, DEDUPE_WORD_BY_SOURCE_ID[sourceId]) : item.name
                  }
                  codes={codesByItem[item.id] ?? []}
                  range={rangeByItem[item.id]}
                  showImage={!LEVEL2_IMAGE_HIDDEN_SOURCE_IDS.has(sourceId)}
                  showMeta={!LEVEL2_META_HIDDEN_SOURCE_IDS.has(sourceId)}
                />
              )
            }

            // 나사게이지(SHS)처럼 2차 분류가 소제목(groupLabel)으로 묶이는 1차 분류는 참고 이미지(SHS 2차
            // 카테고리 예시.png)의 표 배치로, 나머지는 기존 5열 그리드로 보여줌
            if (level2List.some((item) => item.groupLabel)) {
              const columns = buildLevel2Columns(level2List)
              return <Level2GroupColumns columns={columns} renderCard={renderCard} edgeToEdge={sourceId === '60'} forceLight={sourceId === 'b0' || sourceId === 'c0'} />
            }

            return (
              <Box sx={{ display: 'grid', gridTemplateColumns: LEVEL2_GRID_COLUMNS, gap: { xs: 1.5, md: 2 } }}>
                {level2List.map((item) => (
                  <Box key={item.id}>{renderCard(item)}</Box>
                ))}
              </Box>
            )
          })()
        ) : (
          <Box sx={{ py: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, color: 'text.secondary', border: '1px solid #E5E7EB', borderRadius: 2 }}>
            <Inventory2OutlinedIcon sx={{ color: 'primary.main' }} />
            <Typography sx={{ fontWeight: 700, color: 'text.primary' }}>세부 분류를 준비하고 있어요</Typography>
            <Typography sx={{ fontSize: '0.875rem' }}>궁금한 상품은 대표전화 {COMPANY_INFO.tel}로 문의해 주세요.</Typography>
          </Box>
        )}

        {level2List.length > 0 && (
          <>
            {/* 카테고리 목록과 '전체 상품' 사이 간격을 줄여서 첫 화면에 상품이 더 보이게 함 — 2026-12-24 피드백 */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: { xs: 3, md: 3.5 }, pb: 2, mb: 2.5, borderBottom: '1px solid #EEF0F2' }}>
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
