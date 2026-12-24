import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Button, ButtonBase, Typography } from '@mui/material'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import AddIcon from '@mui/icons-material/Add'
import { BRANDS, COMPANY_INFO } from '../../constants/siteData'
import { getIconImage, getSecondaryTipImage } from '../../constants/categoryTipImages'
import { MEGA_MENU_CATEGORIES, getLevel2Categories } from '../../constants/megaMenu'
import { buildLevel2Groups } from '../../utils/categoryPage'
import useShop from '../../hooks/useShop'

const LEFT_WIDTH = 250 // 선택된 줄(굵은 글자 + 화살표)에서도 가장 긴 이름이 잘리지 않는 폭
const LEFT_BG = '#1E1F22'
const LINE = '1px solid #EEF0F2'
const ACCENT_BG = '#FFF4ED'

// 왼쪽 목록 한 줄 높이. 분류가 많아 글이 촘촘해 보이지 않도록 넉넉하게
const ROW_HEIGHT = 40
// 왼쪽 목록 위아래 여백(px)
const LIST_PADDING = 8
// 처음에는 미쓰도요 로고가 있는 줄(마지막 미쓰도요 줄)까지만 보이고, 나머지는 목록 안에서 스크롤해서 봄
const VISIBLE_ROWS = MEGA_MENU_CATEGORIES.findLastIndex((category) => category.brands.includes('mitutoyo')) + 1
const MENU_HEIGHT = ROW_HEIGHT * VISIBLE_ROWS + LIST_PADDING * 2

// 처음 열었을 때 오른쪽에 보여줄 분류 (레퍼런스처럼 세부 분류가 있는 캘리퍼스)
const DEFAULT_ACTIVE_ID = 'caliper'

const findBrand = (brandId) => BRANDS.find((brand) => brand.id === brandId)

// 왼쪽 목록의 브랜드 로고: 어두운 바탕에서 보이도록 흰색으로 바꿔서 표시 (선택 안 된 줄은 살짝 흐리게)
const BrandLogos = ({ brandIds, isActive }) => (
  <Box sx={{ width: 60, mr: 1.5, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 0.5 }}>
    {brandIds.map((brandId) => {
      const brand = findBrand(brandId)
      if (!brand) return null
      return (
        <Box
          key={brandId}
          component="img"
          src={brand.logoImage}
          alt={brand.name}
          sx={{
            display: 'block',
            maxWidth: brandIds.length > 1 ? 27 : 56,
            maxHeight: 13,
            objectFit: 'contain',
            filter: 'brightness(0) invert(1)',
            opacity: isActive ? 1 : 0.7,
            transition: 'opacity .15s',
          }}
        />
      )
    })}
  </Box>
)

// 2차 분류 항목 크기 기준 (모든 항목이 같은 값을 써서 크기·정렬이 통일됨)
const ITEM_HEIGHT = 44 // 한 칸 높이. 사진은 평소에 안 보이고 커서를 올렸을 때만 떠서 글자만 있어도 됨
const ITEM_HOVER_BG = '#F3F4F6' // 마우스 오버 연회색

// 1차 분류를 누른 페이지(CategoryGroupPage)와 같은 사진을 쓰는 1차 분류 번호. 거기서는 조(jaw)·고정나사
// 클로즈업 사진(getIconImage)을 쓰는데, 여기 '전체 카테고리' 메뉴는 기존 저화질 분류 표 사진(item.image)을
// 써서 서로 달라 보였음 — 2026-12-21 피드백으로 캘리퍼스측정(30)·외측 마이크로미터(40)부터 맞춤
const TIP_IMAGE_SOURCE_IDS = new Set(['30', '40'])

// 오른쪽 2차 분류 글자(칸)에 커서를 올리면 뜨는 큰 미리보기 사진 크기. 평소에는 칸에 사진을
// 아예 보여주지 않고, 커서를 올렸을 때만 이 사진으로 보여줌 (2026-12-21 피드백)
// 조 클로즈업 사진(getIconImage)은 원본이 커서 키워도 또렷하지만, 기존 저화질 분류 표 사진(item.image,
// 원본이 150×100밖에 안 됨)은 크게 키우면 화질이 깨져서 — 2026-12-21 피드백 — 원본보다 작게 보여줘서
// 더 또렷하게 함
const LEVEL2_PREVIEW_SIZE = { width: 130, height: 98 }
const LEVEL2_PREVIEW_SIZE_SMALL = { width: 90, height: 68 }
const LEVEL2_PREVIEW_MARGIN = 8 // 패널 가장자리에서 최소 이만큼은 띄워서 잘리지 않게 함

// 오른쪽 2차 분류 1개: 이름만 보여주고(사진은 평소에 숨김), 누르면 그 분류 페이지로 이동,
// 커서를 올리면(또는 키보드로 포커스하면) 큰 사진이 뜸
const Level2Item = ({ item, onSelect, useTipImage, onPreview, onPreviewEnd }) => (
  <ButtonBase
    onClick={onSelect}
    onMouseEnter={(event) => onPreview(event, item, useTipImage)}
    onFocus={(event) => onPreview(event, item, useTipImage)}
    onMouseLeave={onPreviewEnd}
    onBlur={onPreviewEnd}
    sx={{
      width: '100%',
      height: ITEM_HEIGHT,
      justifyContent: 'flex-start',
      px: 1.5,
      borderRadius: 1.5,
      textAlign: 'left',
      transition: 'background-color .15s',
      '& .item-name': { transition: 'color .15s' },
      // 마우스 오버: 연회색 배경 + 이름만 주황색으로 포인트
      '&:hover, &:focus-visible': {
        bgcolor: ITEM_HOVER_BG,
        '& .item-name': { color: 'primary.main' },
      },
    }}
  >
    <Box
      component="span"
      className="item-name"
      // 긴 이름은 2줄까지만 (넘치면 …), 전체 이름은 마우스를 올리면 보임
      title={item.name}
      sx={{
        flex: 1,
        minWidth: 0,
        fontSize: '0.875rem',
        fontWeight: 500,
        lineHeight: 1.4,
        color: '#333',
        wordBreak: 'keep-all',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}
    >
      {item.name}
    </Box>
  </ButtonBase>
)

// 나사게이지(b0)처럼 groupLabel이 붙은 분류를 위한 레이아웃: 레퍼런스(경화상사_2차카테고리.png)처럼
// 소제목 아래 세로 목록을 두고, 여러 그룹을 여러 단에 자연스럽게 흘려보냄 — 2026-12-23 요청
// (표 느낌의 가로 묶음보다 소제목이 더 또렷하고, 참고 사진이 레퍼런스처럼 간결함)
// 플러그/링으로 쪼개진 2차 분류는 item.name이 그냥 '플러그'·'링'뿐이라 이 목록에서 계속
// '플러그, 링, 플러그, 링...'처럼 구분이 안 됨 — 분류 이름(family)을 앞에 붙여줌(2026-12-24 피드백,
// 분류 경로 드롭다운(CategoryListPage)에서 같은 문제를 고친 것과 동일한 방식)
const level2ItemLabel = (item) => (item.splitLabel ? `${item.splitLabel.family} ${item.splitLabel.part}` : item.name)

// 'M 플러그'·'M 링'처럼 같은 분류(family)가 용도별로 나뉜 항목 둘은 세로로 쌓지 않고 한 줄에
// 나란히 보여줌 — 2차 목록 페이지(CategoryGroupPage)의 카드 배치와 같은 방식(2026-12-24 피드백)
const groupLevel2Rows = (items) => {
  const rows = []
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i]
    const next = items[i + 1]
    if (item.splitLabel && next?.splitLabel && item.splitLabel.family === next.splitLabel.family) {
      rows.push([item, next])
      i += 1
    } else {
      rows.push([item])
    }
  }
  return rows
}

// 자리만 있는 빈 칸(실제 분류 없이 소제목만 남겨둔 것, 예: 나사게이지의 '특수')은 누를 수 없고
// 준비 중이라는 것만 알 수 있게 흐리게 보여줌 — 2026-12-24 피드백
const Level2TextButton = ({ item, onSelect }) =>
  item.isPlaceholder ? (
    <Box sx={{ width: '100%', py: 0.5, px: 0.5, fontSize: '0.8125rem', color: 'text.secondary' }}>준비 중</Box>
  ) : (
  <ButtonBase
    onClick={onSelect}
    sx={{
      display: 'block',
      width: '100%',
      justifyContent: 'flex-start',
      textAlign: 'left',
      py: 0.5,
      px: 0.5,
      borderRadius: 1,
      fontSize: '0.8125rem',
      // 세부 분류 글자가 너무 흐려 보인다는 피드백(2026-12-24) — 기본 회색(text.secondary, #666)보다
      // 살짝 더 진하게
      color: '#555',
      transition: 'color .15s',
      '&:hover, &:focus-visible': { color: 'primary.main' },
    }}
  >
    {level2ItemLabel(item)}
  </ButtonBase>
  )

const Level2TextGroup = ({ label, items, onSelect }) => (
  <Box sx={{ breakInside: 'avoid', mb: 2.5 }}>
    {/* 소제목(미터·관용 데이퍼·유니파이 등)을 아래 목록과 구분되게 회색 선으로 나눔 — 2026-12-24 피드백 */}
    <Typography sx={{ fontSize: '0.9375rem', fontWeight: 700, color: '#222', pb: 0.75, mb: 0.75, borderBottom: '1px solid #E5E7EB' }}>
      {label}
    </Typography>
    {groupLevel2Rows(items).map((row) => (
      <Box key={row[0].id} sx={{ display: 'flex', gap: 0.5 }}>
        {row.map((item) => (
          <Box key={item.id} sx={{ flex: 1, minWidth: 0 }}>
            <Level2TextButton item={item} onSelect={() => onSelect(item.id)} />
          </Box>
        ))}
      </Box>
    ))}
  </Box>
)

// 세부 분류가 아직 없는 분류에서 오른쪽에 보여주는 안내
const EmptyState = ({ category, onSelect }) => (
  <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 1 }}>
    <Box sx={{ width: 56, height: 56, mb: 0.5, borderRadius: '50%', bgcolor: ACCENT_BG, color: 'primary.main', display: 'grid', placeItems: 'center' }}>
      <Inventory2OutlinedIcon />
    </Box>
    <Typography sx={{ fontSize: '0.9375rem', fontWeight: 700 }}>세부 분류를 준비하고 있어요</Typography>
    <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
      {category.categoryId ? '아래 버튼을 누르면 이 분류의 상품을 바로 볼 수 있어요.' : `궁금한 상품은 대표전화 ${COMPANY_INFO.tel}로 문의해 주세요.`}
    </Typography>
    <Button variant="contained" disableElevation endIcon={<ArrowForwardIcon />} onClick={onSelect} sx={{ mt: 1.5, px: 2.5, borderRadius: 999, fontWeight: 600 }}>
      {category.name} {category.categoryId ? '상품 보기' : '문의하기'}
    </Button>
  </Box>
)

// 상단 '전체 카테고리' 메가메뉴 (검정 메뉴 바 바로 아래로 펼쳐짐)
// 레퍼런스: 이미지/래퍼런스_2차 카테고리.png
// 왼쪽: 1차 분류 목록 (마우스를 올리거나 Tab으로 이동하면 오른쪽 내용이 바뀜, 누르면 그 분류로 이동)
// 오른쪽: 선택한 분류의 경로·제목·대표 이미지 + 2차 분류 목록 (누르면 그 2차 분류 페이지로 이동)
const CategoryMegaMenu = ({ onClose }) => {
  const { notify } = useShop()
  const navigate = useNavigate()
  const [activeId, setActiveId] = useState(DEFAULT_ACTIVE_ID)
  const active = MEGA_MENU_CATEGORIES.find((category) => category.id === activeId) ?? MEGA_MENU_CATEGORIES[0]
  const level2List = getLevel2Categories(active.sourceId)

  // 오른쪽 2차 분류 칸에 커서를 올리면 그 글자를 가리지 않도록 바로 위(공간이 없으면 아래)에 스르륵
  // 페이드인되는 큰 미리보기 사진. 아래/위로 튀어 오르거나 좌우로 미끄러지듯 움직이면 정신없다는
  // 2026-12-21 피드백으로 위치는 투명도 전환 없이 바로 자리를 잡고(opacity만 전환), 글자 위에
  // 겹치지도 않게 함. 오른쪽 영역(rightRef) 기준 좌표로 계산해서 패널 바깥으로 잘리지 않게 가둬둠(clamp)
  const rightRef = useRef(null)
  const [level2Preview, setLevel2Preview] = useState(null) // { image, secondaryImage, size, top, left }

  const showLevel2Preview = (event, item, useTipImage) => {
    const image = (useTipImage && getIconImage(item.id)) || item.image
    if (!image || !rightRef.current) {
      setLevel2Preview(null)
      return
    }
    const size = useTipImage ? LEVEL2_PREVIEW_SIZE : LEVEL2_PREVIEW_SIZE_SMALL
    const secondaryImage = useTipImage ? getSecondaryTipImage(item.id) : null
    const itemRect = event.currentTarget.getBoundingClientRect()
    const rootRect = rightRef.current.getBoundingClientRect()
    const halfW = size.width / 2
    const gap = 8
    const centerX = itemRect.left - rootRect.left + itemRect.width / 2
    const left = Math.min(Math.max(centerX, halfW + LEVEL2_PREVIEW_MARGIN), rootRect.width - halfW - LEVEL2_PREVIEW_MARGIN)
    const itemTop = itemRect.top - rootRect.top
    const itemBottom = itemRect.bottom - rootRect.top
    const fitsAbove = itemTop - gap - size.height >= LEVEL2_PREVIEW_MARGIN
    const top = fitsAbove ? itemTop - gap : itemBottom + gap
    const origin = fitsAbove ? 'bottom' : 'top'
    setLevel2Preview({ image, secondaryImage, size, left, top, origin })
  }

  const openLevel2 = (level2Id) => {
    onClose()
    navigate(`/category/${level2Id}`)
  }

  // 1차 분류를 누르면: 그 1차 분류 페이지(2차 분류 목록)로 이동 (홈 분류 카드와 같은 곳)
  // 세부 분류가 아직 없는 분류는 그 페이지에서 '준비 중' 안내가 나옴
  const select = (category) => {
    onClose()
    navigate(`/categories/${category.sourceId}`)
  }

  return (
    <Box sx={{ display: 'flex', height: MENU_HEIGHT }}>
      {/* 왼쪽: 1차 분류 목록 */}
      <Box
        component="ul"
        sx={{
          width: LEFT_WIDTH,
          flexShrink: 0,
          m: 0,
          px: 1,
          py: `${LIST_PADDING}px`,
          listStyle: 'none',
          bgcolor: LEFT_BG,
          color: '#fff',
          overflowY: 'auto',
          // 스크롤할 수 있다는 걸 알 수 있게 얇은 회색 스크롤바를 보여줌
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(255,255,255,0.3) transparent',
        }}
      >
        {MEGA_MENU_CATEGORIES.map((category) => {
          const isActive = category.id === active.id
          return (
            <li key={category.id}>
              <ButtonBase
                onMouseEnter={() => setActiveId(category.id)}
                onFocus={() => setActiveId(category.id)}
                onClick={() => select(category)}
                aria-current={isActive ? 'true' : undefined}
                sx={{
                  width: '100%',
                  height: ROW_HEIGHT,
                  justifyContent: 'flex-start',
                  pl: 1.5,
                  pr: 1,
                  borderRadius: 1.5,
                  fontSize: '0.875rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.82)',
                  bgcolor: isActive ? 'primary.main' : 'transparent',
                  transition: 'background-color .15s, color .15s',
                  '&:hover': { bgcolor: isActive ? 'primary.main' : 'rgba(255,255,255,0.06)' },
                }}
              >
                <BrandLogos brandIds={category.brands} isActive={isActive} />
                {/* 화살표는 줄 끝이 아니라 글자 바로 오른쪽에. 글자 줄 높이를 화살표(18px)와 맞춰 세로 가운데 정렬 */}
                <Box component="span" sx={{ minWidth: 0, textAlign: 'left', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: '18px' }}>
                  {category.name}
                </Box>
                {isActive && <ChevronRightIcon sx={{ display: 'block', flexShrink: 0, ml: 0.5, fontSize: 18 }} />}
              </ButtonBase>
            </li>
          )
        })}
        <li>
          <ButtonBase
            onClick={() => {
              onClose()
              notify(`전체 분류는 준비 중이에요. 대표전화 ${COMPANY_INFO.tel}로 문의해 주세요.`, 'info')
            }}
            sx={{
              width: '100%',
              height: ROW_HEIGHT,
              mt: 0.5,
              justifyContent: 'center',
              gap: 0.5,
              borderRadius: 1.5,
              border: '1px solid rgba(255,255,255,0.15)',
              fontSize: '0.8125rem',
              color: 'rgba(255,255,255,0.7)',
              '&:hover': { color: '#fff', borderColor: 'rgba(255,255,255,0.35)' },
            }}
          >
            더보기 <AddIcon sx={{ fontSize: 16 }} />
          </ButtonBase>
        </li>
      </Box>

      {/* 오른쪽: 선택한 분류 내용 */}
      <Box ref={rightRef} sx={{ position: 'relative', flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', bgcolor: '#fff' }}>
        {/* 제목 영역: 경로(홈 > 분류) + 주황 세로 바와 제목 + 아래 연회색 구분선
            흰 바탕에 장식 없이, 주황색은 세로 바에만 씀. 높이는 기존과 같은 76px(위아래 14px + 경로 16px + 간격 8px + 제목 24px)
            왼쪽 여백(28px)은 아래 2차 분류 사진의 왼쪽 끝과 맞춤 */}
        <Box sx={{ px: 3.5, py: 1.75, bgcolor: '#fff', borderBottom: LINE }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, height: 16, fontSize: '0.6875rem', color: 'text.secondary' }}>
            <HomeOutlinedIcon sx={{ fontSize: 14 }} />
            <Box component="span" sx={{ ml: 0.25 }}>
              홈
            </Box>
            <ChevronRightIcon sx={{ fontSize: 14 }} />
            {active.name}
          </Box>
          <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1.25, height: 24 }}>
            <Box component="span" sx={{ width: 4, height: 18, borderRadius: 1, bgcolor: 'primary.main', flexShrink: 0 }} />
            <Typography component="h2" sx={{ fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.2, color: '#222' }}>
              {active.name}
            </Typography>
            {/* 짧은 설명: 세부 분류 수 대신, 1차 분류 페이지(CategoryGroupPage)와 똑같이 '디지매틱+아날로그'로 통일 — 2026-12-21 피드백
                나사게이지(b0)는 디지매틱·아날로그 구분이 없는 상품이라 이 설명 자체를 안 보여줌 — 사장님 피드백(2026-12-23) */}
            {level2List.length > 0 && active.sourceId !== 'b0' && (
              <Typography component="span" sx={{ ml: 0.5, fontSize: '0.8125rem', color: 'text.secondary' }}>
                디지매틱+아날로그
              </Typography>
            )}
          </Box>
        </Box>

        {/* 2차 분류 (넘치면 이 안에서만 스크롤)
            scrollbarGutter: 스크롤바 자리를 항상 비워 둬서 스크롤바가 항목 위에 겹치지 않음 (스크롤이 생겨도 정렬이 안 흔들림)
            아래 여백을 넉넉히 둬서 마지막 줄이 메뉴 끝에 붙지 않게 함 */}
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            scrollbarGutter: 'stable',
            scrollbarWidth: 'thin',
            scrollbarColor: '#D1D5DB transparent',
            pl: 2.5,
            pr: 1.5,
            pt: 2,
            pb: 4,
          }}
        >
          {level2List.length > 0 ? (
            level2List.some((item) => item.groupLabel) ? (
              // 나사게이지(b0)처럼 쪼개진 분류라 groupLabel이 붙은 항목은, 레퍼런스(경화상사_2차카테고리.png)처럼
              // 그룹마다 소제목을 두고 그 아래 세로 목록으로 나열, 여러 그룹을 여러 단에 자연스럽게 흘려보냄
              // (표 느낌의 가로 묶음보다 소제목이 더 또렷하다는 2026-12-23 요청으로 바꿈)
              <Box sx={{ columnCount: { xs: 1, sm: 2, md: 3 }, columnGap: '32px' }}>
                {buildLevel2Groups(level2List).map((group, groupIndex) => (
                  <Level2TextGroup key={group.label ?? groupIndex} label={group.label} items={group.items} onSelect={openLevel2} />
                ))}
              </Box>
            ) : (
              // 3열, 열 너비는 똑같이 나누고 가로·세로 간격을 8px로 통일
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1, alignItems: 'center' }}>
                {level2List.map((item) => (
                  <Level2Item
                    key={item.id}
                    item={item}
                    onSelect={() => openLevel2(item.id)}
                    useTipImage={TIP_IMAGE_SOURCE_IDS.has(active.sourceId)}
                    onPreview={showLevel2Preview}
                    onPreviewEnd={() => setLevel2Preview(null)}
                  />
                ))}
              </Box>
            )
          ) : (
            <EmptyState category={active} onSelect={() => select(active)} />
          )}
        </Box>

        {/* 2차 분류 칸 글자를 가리지 않도록 바로 위(공간이 없으면 아래)에 스르륵 떴다가,
            마우스를 떼면 스르륵 사라짐(투명도만 바뀜, 자리는 안 움직임) — 2026-12-21 피드백 */}
        <Box
          sx={{
            position: 'absolute',
            left: level2Preview?.left ?? 0,
            top: level2Preview?.top ?? 0,
            transform: `translate(-50%, ${level2Preview?.origin === 'bottom' ? '-100%' : '0'})`,
            width: level2Preview?.size.width ?? LEVEL2_PREVIEW_SIZE.width,
            height: level2Preview?.size.height ?? LEVEL2_PREVIEW_SIZE.height,
            p: 1,
            bgcolor: '#fff',
            borderRadius: 1.5,
            boxShadow: '0 10px 28px rgba(0,0,0,0.22)',
            opacity: level2Preview ? 1 : 0,
            visibility: level2Preview ? 'visible' : 'hidden',
            pointerEvents: 'none',
            zIndex: 30,
            transition: 'opacity .2s ease',
          }}
        >
          {level2Preview && (
            <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Box
                component="img"
                src={level2Preview.image}
                alt=""
                sx={{ width: '100%', height: level2Preview.secondaryImage ? '50%' : '100%', objectFit: 'contain', borderRadius: 1 }}
              />
              {level2Preview.secondaryImage && (
                <Box component="img" src={level2Preview.secondaryImage} alt="" sx={{ width: '100%', height: '50%', objectFit: 'contain', borderRadius: 1 }} />
              )}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  )
}

export default CategoryMegaMenu
