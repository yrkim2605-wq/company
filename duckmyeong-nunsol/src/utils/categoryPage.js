// 자동 수집한 2차 분류 데이터(public/data/categories/{id}.json)를 분류 페이지 화면에 맞는 모양으로 바꿈
// (직접 손본 페이지 constants/categoryList.js 와 같은 모양이 되도록)
import { findSpec, hasOutput, hasWaterproof } from './productSpecs'

// 로고 파일 내용이 이름과 맞는 브랜드만 로고로 보여줌 (나머지는 이름 글자로)
const LOGO_BRANDS = { mitutoyo: 'mitutoyo', dormer: 'dormer', kanetec: 'kanetec', tohnichi: 'tohnichi' }

// 카드에 보여줄 사양 2줄: 규격·분해능·정도를 먼저, 없으면 앞에서부터
const SPEC_PRIORITY = ['규격', '분해능/급수', '정도']
const pickSpecs = (specs) => {
  const preferred = SPEC_PRIORITY.map((label) => specs.find((spec) => spec.label === label)).filter(Boolean)
  const rest = specs.filter((spec) => !SPEC_PRIORITY.includes(spec.label))
  return [...preferred, ...rest].slice(0, 2)
}

// 배지: 기존 사이트 '히트' → BEST, '추천'은 쓰지 않음 (3차 카테고리 페이지 기준과 같음)
const normalizeBadges = (badges) => [...new Set(badges.filter((badge) => badge !== '추천').map((badge) => (badge === '히트' ? 'BEST' : badge)))]

const uniqueOptions = (values) => [...new Set(values.filter(Boolean))]

// 2차 분류 목록을 groupLabel 기준으로 묶음: 쪼개진 분류(megaMenu.js의 groupLabel)가 원래 한 분류였다는 걸
// 알아볼 수 있게, 같은 groupLabel끼리 한 그룹으로 모음 (CategoryGroupPage의 표 레이아웃과 CategoryMegaMenu의
// '전체 카테고리' 드롭다운이 같은 로직을 씀 — 2026-12-23)
export const buildLevel2Groups = (items) => {
  const groups = []
  items.forEach((item) => {
    const last = groups[groups.length - 1]
    if (last && last.label === item.groupLabel) {
      last.items.push(item)
    } else {
      groups.push({ label: item.groupLabel, items: [item] })
    }
  })
  return groups
}

// CategoryGroupPage의 표(그리드) 레이아웃 전용: groupLabel이 달라도 같은 칸(열)에 위아래로 쌓고 싶은
// 그룹이 있을 때 씀(megaMenu.js의 columnGroup). 유니파이-MIL(b050)을 유니파이-ANSI(b040)와 소제목은
// 다르게 두되 같은 칸 밑에 쌓아 달라는 피드백(2026-12-24)으로 추가 — columnGroup이 없으면 groupLabel을
// 칸 기준으로 그대로 써서(buildLevel2Groups와 동일하게) 기존 분류는 전혀 영향받지 않음
export const buildLevel2Columns = (items) => {
  const columns = []
  items.forEach((item) => {
    const columnKey = item.columnGroup ?? item.groupLabel
    const lastColumn = columns[columns.length - 1]
    if (lastColumn && lastColumn.key === columnKey) {
      const lastBlock = lastColumn.blocks[lastColumn.blocks.length - 1]
      if (lastBlock && lastBlock.label === item.groupLabel) {
        lastBlock.items.push(item)
      } else {
        lastColumn.blocks.push({ label: item.groupLabel, items: [item] })
      }
    } else {
      columns.push({ key: columnKey, blocks: [{ label: item.groupLabel, items: [item] }] })
    }
  })
  return columns
}

// 측정범위(규격 '0-25mm' 등)로 필터 묶음을 정함. '1.4x0.3'처럼 범위 모양이 아니면(나사/한계 게이지
// 등) null — 그런 분류에는 측정범위 필터를 안 보여줌
const RANGE_PATTERN = /^(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s*mm$/i
const RANGE_LABELS = { '0-150': '0 - 150 mm', '150-300': '150 - 300 mm', '300+': '300 mm 이상' }
const getRangeGroup = (size) => {
  const match = size.match(RANGE_PATTERN)
  if (!match) return null
  const max = Number(match[2])
  if (max <= 150) return '0-150'
  if (max <= 300) return '150-300'
  return '300+'
}

// 분해능 값에서 IP(방수)·SPC(출력)·전압 같은 덧붙은 표시를 떼고 순수 분해능/급수 값만 남김
//   '0.001_IP65,SPC' → '0.001' (측정장비류 관례, '_'로 구분)
//   '0.001-DC12-24V' → '0.001' ('-IP'/'-DC'/'-SPC'로 구분하는 분류도 있음)
//   'GPIP Ⅱ' → 'GPIP Ⅱ' (나사/한계 게이지 급수 표기는 그대로)
const parseResolutionValue = (value) => value.split(/_|-(?=IP|DC|SPC)/)[0].trim()

// 2~12개의 서로 다른 값이 있고, 절반 이상의 상품에 값이 있어야 "걸러볼 만한" 필터로 봄
// (너무 적으면(1개) 의미가 없고, 너무 많으면(13개+) 드롭다운이 오히려 복잡해짐)
const MIN_FILTER_VALUES = 2
const MAX_FILTER_VALUES = 12
const isUsefulCategoricalFilter = (values, totalCount) => {
  const withValue = values.filter((value) => value && value !== '-')
  return uniqueOptions(withValue).length >= MIN_FILTER_VALUES && uniqueOptions(withValue).length <= MAX_FILTER_VALUES && withValue.length >= totalCount * 0.5
}

// 자동 수집 데이터 상품 하나에 분류별 필터용 필드를 매김: 규격·분해능/급수·정도 사양을 읽어서
// 측정범위(range)·분해능/급수(resolution)·정도(accuracy)·방수(waterproof)·데이터출력(output)으로 바꿔 둠
// (외측 마이크로미터(4010)처럼 디자인팀이 직접 만든 분류는 이미 같은 이름의 필드를 갖고 있어 그대로 씀)
// — 2026-12-23 피드백: 제조사·재고뿐 아니라 분류마다 중요한 사양으로도 걸러볼 수 있게 해달라는 요청
export const deriveGenericFilterFields = (product) => {
  const specs = product.allSpecs ?? product.specs ?? []
  const size = findSpec(specs, ['규격', '측정범위'])
  const resolution = findSpec(specs, ['분해능/급수', '분해능'])
  const accuracy = findSpec(specs, ['정도'])
  const feature = findSpec(specs, ['기능/특징', '용도', '참고'])
  return {
    ...product,
    range: size === '-' ? null : getRangeGroup(size),
    resolution: resolution === '-' ? '-' : parseResolutionValue(resolution),
    accuracy,
    waterproof: hasWaterproof(resolution, feature, product.name) ? 'yes' : 'no',
    output: hasOutput(resolution, feature, product.name) ? 'yes' : 'no',
  }
}

// 제조사·재고 + (있으면) 측정범위·분해능/급수·정도·방수기능·데이터출력까지 상품 데이터를 보고 필터를 계산
// (자동 수집 데이터 페이지, 또는 그런 페이지끼리 합친 뒤에 씀. products는 deriveGenericFilterFields를 거친 상태여야 함)
export const buildGenericFilters = (products) => {
  const brands = uniqueOptions(products.map((product) => product.brand))
  const stocks = uniqueOptions(products.map((product) => product.stock))
  const filters = [
    {
      key: 'brand',
      label: '제조사',
      options: brands.map((brand) => ({ value: brand, label: brand, logo: LOGO_BRANDS[brand.toLowerCase()] })),
    },
    { key: 'stock', label: '재고', options: stocks.map((stock) => ({ value: stock, label: stock })) },
  ]

  const ranges = products.map((product) => product.range)
  if (isUsefulCategoricalFilter(ranges, products.length)) {
    const distinct = uniqueOptions(ranges)
    filters.push({
      key: 'range',
      label: '측정범위',
      options: ['0-150', '150-300', '300+'].filter((key) => distinct.includes(key)).map((key) => ({ value: key, label: RANGE_LABELS[key] })),
    })
  }

  const resolutions = products.map((product) => product.resolution)
  if (isUsefulCategoricalFilter(resolutions, products.length)) {
    filters.push({
      key: 'resolution',
      label: '분해능/급수',
      options: uniqueOptions(resolutions)
        .sort()
        .map((value) => ({ value, label: value })),
    })
  }

  const accuracies = products.map((product) => product.accuracy)
  if (isUsefulCategoricalFilter(accuracies, products.length)) {
    filters.push({
      key: 'accuracy',
      label: '정도',
      options: uniqueOptions(accuracies)
        .sort()
        .map((value) => ({ value, label: value })),
    })
  }

  // 방수·데이터출력은 전부 같은 값이면(예: 전부 미방수) 걸러볼 의미가 없어서, 섞여 있을 때만 보여줌
  const waterproofs = products.map((product) => product.waterproof)
  if (uniqueOptions(waterproofs).length > 1) {
    filters.push({
      key: 'waterproof',
      label: '방수기능',
      options: [
        { value: 'yes', label: '방수' },
        { value: 'no', label: '미방수' },
      ],
    })
  }

  const outputs = products.map((product) => product.output)
  if (uniqueOptions(outputs).length > 1) {
    filters.push({
      key: 'output',
      label: '데이터 출력',
      options: [
        { value: 'yes', label: '출력' },
        { value: 'no', label: '미출력' },
      ],
    })
  }

  return filters.filter((filter) => filter.options.length > 0)
}

export const normalizeCategoryPage = (data) => {
  const products = data.products.map((product) => ({
    ...deriveGenericFilterFields(product),
    badges: normalizeBadges(product.badges),
    specs: pickSpecs(product.specs), // 카드에 보여줄 2줄
    allSpecs: product.specs, // 상세 페이지 정보 표에 쓰는 전체 사양
    detailPath: `/category/${data.id}/${product.id}`, // 카드를 누르면 상세 페이지로
  }))

  // 대표 이미지: 사진이 있는 첫 상품 (흰 여백이 넓어서 살짝 확대)
  const firstWithImage = products.find((product) => product.image)

  return {
    id: data.id,
    parentId: data.parentId,
    title: data.title,
    image: firstWithImage?.image ?? null,
    imageZoom: 1.15,
    // 기존 쇼핑몰 분류 그림은 위아래에 글자가 있어서 화면에서 가운데 띠만 보여줌 (CategoryThumb)
    subCategories: data.subCategories.map((sub) => ({ ...sub, imageType: 'band' })),
    filters: buildGenericFilters(products),
    products,
  }
}

// 측정범위·분해능·방수기능·데이터출력 필터(디자인팀이 손본 분류 전용)가 있는 곳에 다른 분류 상품을 합칠 때,
// 그 상품에도 같은 기준으로 값을 매겨서 필터가 계속 제대로 걸러지게 함
const deriveMicrometerFilterFields = (product) => {
  const size = product.allSpecs?.find((spec) => spec.label === '규격')?.value
  const resolution = product.allSpecs?.find((spec) => spec.label === '분해능/급수')?.value ?? ''
  return {
    ...product,
    range: size ? getRangeGroup(size) : null,
    resolution: resolution.startsWith('0.0001') ? '0.0001' : '0.001',
    waterproof: resolution.includes('IP65') || product.name.includes('고정도') ? 'yes' : 'no',
    output: resolution.includes('SPC') ? 'yes' : 'no',
  }
}

// 2차 분류 여러 개를 분류 카드 1개 + 페이지 1개로 합침 (외측 마이크로미터 디자인 피드백, 2026-12-16)
//   base의 틀(대표 이미지 등)을 그대로 쓰고 상품·세부 분류를 더함.
//   base가 측정범위 등 전용 필터를 쓰면 그 필터를 그대로 쓰고 합쳐지는 상품에도 같은 값을 매기고,
//   그 외(자동 수집 데이터끼리 합치는 경우)엔 합친 전체 상품 기준으로 제조사·재고 필터를 다시 계산함
export const mergeCategoryPages = (base, extras) => {
  const hasMicrometerFilters = base.filters.some((filter) => ['range', 'resolution', 'waterproof', 'output'].includes(filter.key))
  const extraProducts = extras.flatMap((page) =>
    page.products.map((product) => {
      // 자동 수집 데이터끼리 합치는 경우(그 외)는 각 페이지가 normalizeCategoryPage에서 이미
      // deriveGenericFilterFields를 거쳐 와서 다시 계산할 필요 없음
      const withFields = hasMicrometerFilters
        ? deriveMicrometerFilterFields({ ...product, brand: product.brand?.toLowerCase() ?? product.brand })
        : product
      // 상세 페이지 주소는 합쳐진 뒤의 분류 번호(base.id)로 다시 맞춤. 그대로 두면 합치면서
      // 목록에서 사라진 원래 분류 번호(여기서는 4030)로 연결돼 '분류를 찾을 수 없음' 처리로
      // 홈으로 튕겨나감 — 2026-12-21: 표준외측의 아날로그 5개 세부 분류(70개 상품) 전부 이 문제였음
      return { ...withFields, detailPath: `/category/${base.id}/${product.id}` }
    }),
  )
  const products = [...base.products, ...extraProducts]

  return {
    ...base,
    subCategories: [...base.subCategories, ...extras.flatMap((page) => page.subCategories)],
    filters: hasMicrometerFilters ? base.filters : buildGenericFilters(products),
    products,
  }
}

// 2차 분류 1개를 여러 가상 분류로 쪼갬 (megaMenu.js의 LEVEL2_SPLIT_INTO, mergeCategoryPages의 반대):
// splitItem.subIds에 속하는 3차 분류·상품만 남기고, 3차 분류 이름 앞의 중복 접두사(stripPrefixes)를 떼어 냄.
// base.products는 이미 normalizeCategoryPage를 거쳐 필터용 필드가 있어서 buildGenericFilters를 바로 다시 돌릴 수 있음
export const splitCategoryPage = (base, splitItem) => {
  const { id, name, subIds, stripPrefixes = [] } = splitItem
  const stripName = (subName) => stripPrefixes.reduce((acc, prefix) => (acc.startsWith(prefix) ? acc.slice(prefix.length) : acc), subName)
  const products = base.products
    .filter((product) => subIds.includes(product.subId))
    .map((product) => ({ ...product, detailPath: `/category/${id}/${product.id}` }))
  return {
    ...base,
    id,
    title: name,
    subCategories: base.subCategories.filter((sub) => subIds.includes(sub.id)).map((sub) => ({ ...sub, name: stripName(sub.name) })),
    filters: buildGenericFilters(products),
    products,
  }
}
