import { useState } from 'react'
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
import useShop from '../../hooks/useShop'
import CategoryThumb from '../common/CategoryThumb'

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
const ITEM_HEIGHT = 60 // 한 칸 높이 (사진 + 위아래 여백). 이름이 2줄이어도 높이가 같음
const ITEM_THUMB_WIDTH = 96 // 사진 너비 (높이는 비율에 맞춰 약 37px)
const ITEM_HOVER_BG = '#F3F4F6' // 마우스 오버 연회색

// 1차 분류를 누른 페이지(CategoryGroupPage)와 같은 사진을 쓰는 1차 분류 번호. 거기서는 조(jaw)·고정나사
// 클로즈업 사진(getIconImage)을 쓰는데, 여기 '전체 카테고리' 메뉴는 기존 저화질 분류 표 사진(item.image)을
// 써서 서로 달라 보였음 — 2026-12-21 피드백으로 캘리퍼스측정(30)·외측 마이크로미터(40)부터 맞춤
const TIP_IMAGE_SOURCE_IDS = new Set(['30', '40'])
const TIP_THUMB_HEIGHT = ITEM_HEIGHT - 16

// CategoryThumb(기존 저화질 분류 표 사진 전용 크롭)과 달리, 이미 제품만 깔끔하게 잘라 둔 조 클로즈업
// 사진은 크롭 없이 그대로 보여줌. 보조 사진(getSecondaryTipImage)이 있으면 위아래로 나눠 보여줌
// (CategoryGroupPage의 IconGridCard와 같은 방식)
const TipThumb = ({ id, fallbackSrc, width = ITEM_THUMB_WIDTH }) => {
  const mainImage = getIconImage(id) ?? fallbackSrc
  const secondaryImage = getSecondaryTipImage(id)
  return (
    <Box
      sx={{
        width,
        height: TIP_THUMB_HEIGHT,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
        bgcolor: '#fff',
        borderRadius: 0.75,
        overflow: 'hidden',
      }}
    >
      <Box component="img" src={mainImage} alt="" loading="lazy" sx={{ width: '100%', height: secondaryImage ? '50%' : '100%', objectFit: 'contain' }} />
      {secondaryImage && <Box component="img" src={secondaryImage} alt="" loading="lazy" sx={{ width: '100%', height: '50%', objectFit: 'contain' }} />}
    </Box>
  )
}

// 오른쪽 2차 분류 1개: 사진 + 이름 (누르면 그 분류 페이지로 이동)
const Level2Item = ({ item, onSelect, useTipImage }) => (
  <ButtonBase
    onClick={onSelect}
    sx={{
      width: '100%',
      height: ITEM_HEIGHT,
      justifyContent: 'flex-start',
      gap: 1.5,
      px: 1,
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
    {useTipImage ? (
      <TipThumb id={item.id} fallbackSrc={item.image} width={ITEM_THUMB_WIDTH} />
    ) : (
      <CategoryThumb src={item.image} width={ITEM_THUMB_WIDTH} />
    )}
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
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', bgcolor: '#fff' }}>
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
            {/* 짧은 설명: 세부 분류 수 (없으면 표시하지 않음) */}
            {level2List.length > 0 && (
              <Typography component="span" sx={{ ml: 0.5, fontSize: '0.8125rem', color: 'text.secondary' }}>
                세부 분류 {level2List.length}개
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
            // 3열, 열 너비는 똑같이 나누고 가로·세로 간격을 8px로 통일
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1, alignItems: 'center' }}>
              {level2List.map((item) => (
                <Level2Item
                  key={item.id}
                  item={item}
                  onSelect={() => openLevel2(item.id)}
                  useTipImage={TIP_IMAGE_SOURCE_IDS.has(active.sourceId)}
                />
              ))}
            </Box>
          ) : (
            <EmptyState category={active} onSelect={() => select(active)} />
          )}
        </Box>
      </Box>
    </Box>
  )
}

export default CategoryMegaMenu
