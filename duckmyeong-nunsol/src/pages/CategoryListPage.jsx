import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Box, ButtonBase, CircularProgress, Container, IconButton, Pagination, Typography } from '@mui/material'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import CloseIcon from '@mui/icons-material/Close'
import GridViewIcon from '@mui/icons-material/GridView'
import ViewListIcon from '@mui/icons-material/ViewList'
import { BrandLabel } from '../components/category/FilterSidebar'
import ListProductCard from '../components/category/ListProductCard'
import CategoryThumb from '../components/common/CategoryThumb'
import ImagePlaceholder from '../components/common/ImagePlaceholder'
import { PAGE_SIZE_OPTIONS, SORT_OPTIONS } from '../constants/categoryList'
import { LEVEL2_MERGE_INTO, MEGA_MENU_CATEGORIES, findLevel2, getLevel2Categories } from '../constants/megaMenu'
import { COMPANY_INFO } from '../constants/siteData'
import useCategoryPage from '../hooks/useCategoryPage'
import usePageTitle from '../hooks/usePageTitle'

const LINE = '1px solid #D1D5DB'
const SUB_KEY = 'subId' // 세부(3차) 분류 조건 이름

// 작은 선택창 (브라우저 기본 select: 모바일에서도 쓰기 편함)
const SmallSelect = ({ label, value, options, onChange, minWidth = 110 }) => (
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

// 상단 분류 경로: HOME > 1차 > 2차 > 3차
//   1차·2차를 바꾸면 그 분류 페이지로 이동, 3차를 바꾸면 이 페이지에서 그 세부 분류 상품만 보여줌
const Breadcrumb = ({ page, subId, onHome, onSelectSub }) => {
  const navigate = useNavigate()
  const level1 = MEGA_MENU_CATEGORIES.find((category) => category.sourceId === page.parentId)
  const level1Options = MEGA_MENU_CATEGORIES.filter((category) => getLevel2Categories(category.sourceId).length > 0).map((category) => ({
    value: category.sourceId,
    label: category.name,
  }))
  const siblings = getLevel2Categories(page.parentId)
  const level2Options = siblings.length > 0 ? siblings.map((item) => ({ value: item.id, label: item.name })) : [{ value: page.id, label: page.title }]
  const level3Options = [{ value: '', label: '전체' }, ...page.subCategories.map((sub) => ({ value: sub.id, label: sub.name }))]

  const goLevel1 = (sourceId) => {
    const first = getLevel2Categories(sourceId)[0]
    if (first) navigate(`/category/${first.id}`)
  }

  return (
    <Box component="nav" aria-label="상품 분류 경로" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75, fontSize: '0.75rem' }}>
      <ButtonBase onClick={onHome} sx={{ fontSize: '0.75rem', fontWeight: 700 }}>
        HOME
      </ButtonBase>
      <ChevronRightIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
      <SmallSelect label="1차 분류" value={level1?.sourceId ?? ''} options={level1Options} onChange={(event) => goLevel1(event.target.value)} />
      <ChevronRightIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
      <SmallSelect label="2차 분류" value={page.id} options={level2Options} onChange={(event) => navigate(`/category/${event.target.value}`)} />
      {page.subCategories.length > 0 && (
        <>
          <ChevronRightIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
          <SmallSelect label="3차 분류" value={subId ?? ''} options={level3Options} onChange={(event) => onSelectSub(event.target.value || null)} />
        </>
      )}
    </Box>
  )
}

// 세부 분류 버튼 사진: 직접 넣은 사진은 그대로, 기존 쇼핑몰 그림은 글자 부분을 잘라서
const SubImage = ({ sub }) => {
  if (sub.imageType === 'band') return <CategoryThumb src={sub.image} width={64} />
  return (
    <Box sx={{ width: 56, height: 28, flexShrink: 0, borderRadius: 0.75, overflow: 'hidden' }}>
      {sub.image ? (
        <Box component="img" src={sub.image} alt="" sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      ) : (
        <ImagePlaceholder label="" sx={{ height: '100%', '& svg': { fontSize: 16 } }} />
      )}
    </Box>
  )
}

// 제목 아래: 대표 이미지 + 세부(3차) 분류 버튼들 (누르면 그 분류 상품만, 다시 누르면 전체)
const SubCategoryArea = ({ page, subId, onSelectSub }) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '180px 1fr' }, gap: 2.5, alignItems: 'start' }}>
    <Box sx={{ aspectRatio: '1 / 1', border: LINE, borderRadius: 2, overflow: 'hidden', display: { xs: 'none', sm: 'block' } }}>
      {page.image ? (
        // 상품 사진은 흰 여백이 넓어서 확대해 제품이 칸을 채우게 함 (넘치는 여백은 잘림)
        <Box
          component="img"
          src={page.image}
          alt={page.title}
          sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${page.imageZoom ?? 1})` }}
        />
      ) : (
        <ImagePlaceholder label="대표 이미지" sx={{ height: '100%' }} />
      )}
    </Box>
    {page.subCategories.length > 0 && (
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 1.25 }}>
        {page.subCategories.map((sub) => {
          const isActive = subId === sub.id
          return (
            <ButtonBase
              key={sub.id}
              onClick={() => onSelectSub(isActive ? null : sub.id)}
              aria-pressed={isActive}
              sx={{
                justifyContent: 'flex-start',
                gap: 1.5,
                minHeight: 38,
                px: 1,
                py: 0.5,
                border: '1px solid',
                borderColor: isActive ? 'primary.main' : '#D1D5DB',
                borderRadius: 1.5,
                bgcolor: isActive ? '#FFF4ED' : '#fff',
                textAlign: 'left',
                transition: 'border-color .15s, background-color .15s',
                '& .sub-name': { color: isActive ? 'primary.main' : 'inherit', fontWeight: isActive ? 700 : 500 },
                '&:hover, &:focus-visible': { borderColor: 'primary.main', bgcolor: '#FFF4ED', '& .sub-name': { color: 'primary.main' } },
              }}
            >
              <SubImage sub={sub} />
              <Box component="span" className="sub-name" sx={{ fontSize: '0.8125rem', lineHeight: 1.35, wordBreak: 'keep-all' }}>
                {sub.name}
              </Box>
            </ButtonBase>
          )
        })}
      </Box>
    )}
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

// 가격문의(null) 상품은 가격순 정렬에서 맨 뒤로
const sortProducts = (products, sort) => {
  const sorted = [...products]
  const priceOf = (product, fallback) => product.price ?? fallback
  if (sort === 'price-asc') sorted.sort((a, b) => priceOf(a, Infinity) - priceOf(b, Infinity))
  if (sort === 'price-desc') sorted.sort((a, b) => priceOf(b, -Infinity) - priceOf(a, -Infinity))
  if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name, 'ko'))
  return sorted
}

const CategoryList = ({ page, onHome }) => {
  usePageTitle(`${page.title} | DMNS 덕명눈솔`)
  const navigate = useNavigate()
  const [selected, setSelected] = useState({})
  const [sort, setSort] = useState('popular')
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0])
  const [currentPage, setCurrentPage] = useState(1)
  const [view, setView] = useState('grid')

  // 세부 분류도 '선택한 조건'에 보이도록 조건 목록 맨 앞에 넣음 (왼쪽 필터에는 안 보임)
  const subFilter = { key: SUB_KEY, label: '세부 분류', options: page.subCategories.map((sub) => ({ value: sub.id, label: sub.name })) }
  const chipFilters = [subFilter, ...page.filters]
  const subId = selected[SUB_KEY]?.[0] ?? null

  // 같은 묶음 안에서는 '또는', 다른 묶음끼리는 '그리고'로 거름
  const filtered = useMemo(() => {
    const matched = page.products.filter((product) =>
      Object.entries(selected).every(([key, values]) => values.length === 0 || values.includes(product[key])),
    )
    return sortProducts(matched, sort)
  }, [page, selected, sort])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  // 드롭다운 하나당 값 하나만 고를 수 있음 (왼쪽 체크박스 필터 대신 상품 위 드롭다운으로)
  const setFilterValue = (key, value) => {
    setSelected((prev) => ({ ...prev, [key]: value ? [value] : [] }))
    setCurrentPage(1)
  }

  // 세부 분류는 한 번에 하나만 (null이면 전체)
  const selectSub = (nextSubId) => {
    setSelected((prev) => ({ ...prev, [SUB_KEY]: nextSubId ? [nextSubId] : [] }))
    setCurrentPage(1)
  }

  const clearChip = (key) => (key === SUB_KEY ? selectSub(null) : setFilterValue(key, ''))

  // HOME을 누르면 홈 화면 처음 상태로
  const goHome = () => {
    onHome()
    navigate('/')
  }

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 2, md: 3 }, pb: { xs: 6, md: 10 } }}>
      <Breadcrumb page={page} subId={subId} onHome={goHome} onSelectSub={selectSub} />

      <Box sx={{ mt: { xs: 2.5, md: 3.5 } }}>
        <Typography
          variant="h2"
          component="h1"
          sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5, fontSize: { xs: '1.125rem', md: '1.25rem' } }}
        >
          <Box component="span" sx={{ width: 6, height: 26, bgcolor: 'primary.main', flexShrink: 0 }} />
          {page.title}
        </Typography>

        <SubCategoryArea page={page} subId={subId} onSelectSub={selectSub} />

        {page.filters.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mt: 3 }}>
            {page.filters.map((filter) => (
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

        <Box sx={{ mt: 1.5 }}>
          <SelectedChips filters={chipFilters} selected={selected} onToggle={clearChip} />
        </Box>

        {/* 상품 수 + 정렬 · 개수 · 보기 방식 */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mt: 3, mb: 1.5 }}>
            <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
              총 <Box component="strong" sx={{ color: 'text.primary' }}>{filtered.length}</Box>개 제품
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SmallSelect label="정렬" value={sort} options={SORT_OPTIONS} onChange={(event) => setSort(event.target.value)} minWidth={96} />
              <SmallSelect
                label="한 번에 보기"
                value={pageSize}
                options={PAGE_SIZE_OPTIONS.map((size) => ({ value: size, label: `${size}개씩 보기` }))}
                onChange={(event) => {
                  setPageSize(Number(event.target.value))
                  setCurrentPage(1)
                }}
                minWidth={96}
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
              {page.products.length === 0
                ? `이 분류는 상품을 준비하고 있어요. 대표전화 ${COMPANY_INFO.tel}로 문의해 주세요.`
                : '조건에 맞는 제품이 없어요. 조건을 바꾸거나 초기화해 보세요.'}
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
    </Container>
  )
}

// 주소(#/category/2차 분류 번호)로 페이지 데이터를 찾음. 없는 분류면 홈으로

const CategoryListPage = ({ onHome }) => {
  const { listId } = useParams()
  // 2개 분류를 1개로 합친 뒤에도 옛 주소(합쳐지기 전 번호)로 들어오면 합쳐진 곳으로 보냄
  const mergeTarget = LEVEL2_MERGE_INTO[listId]
  const { status, page } = useCategoryPage(mergeTarget ?? listId)

  if (mergeTarget) return <Navigate to={`/category/${mergeTarget}`} replace />
  if (status === 'notFound') return <Navigate to="/" replace />
  if (status === 'loading' || status === 'error') {
    const title = findLevel2(listId)?.level2.name
    return (
      <Box sx={{ py: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, color: 'text.secondary', fontSize: '0.875rem' }}>
        {status === 'loading' ? <CircularProgress size={28} /> : null}
        {status === 'loading' ? `${title ?? '분류'} 상품을 불러오고 있어요` : '상품 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'}
      </Box>
    )
  }

  // key: 다른 분류로 바뀌면 필터 등 상태를 처음부터 다시 시작
  return <CategoryList key={page.id} page={page} onHome={onHome} />
}

export default CategoryListPage
