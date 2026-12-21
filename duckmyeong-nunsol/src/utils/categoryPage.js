// 자동 수집한 2차 분류 데이터(public/data/categories/{id}.json)를 분류 페이지 화면에 맞는 모양으로 바꿈
// (직접 손본 페이지 constants/categoryList.js 와 같은 모양이 되도록)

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

// 제조사·재고 기준으로 필터를 다시 계산 (자동 수집 데이터 페이지, 또는 그런 페이지끼리 합친 뒤에 씀)
const buildGenericFilters = (products) => {
  const brands = uniqueOptions(products.map((product) => product.brand))
  const stocks = uniqueOptions(products.map((product) => product.stock))
  return [
    {
      key: 'brand',
      label: '제조사',
      options: brands.map((brand) => ({ value: brand, label: brand, logo: LOGO_BRANDS[brand.toLowerCase()] })),
    },
    { key: 'stock', label: '재고', options: stocks.map((stock) => ({ value: stock, label: stock })) },
  ].filter((filter) => filter.options.length > 0)
}

export const normalizeCategoryPage = (data) => {
  const products = data.products.map((product) => ({
    ...product,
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

// 측정범위(규격 '0-25mm' 등)로 필터 묶음을 정함 (constants/categoryList.js의 getRangeGroup과 같은 기준)
const getRangeGroup = (size) => {
  const max = Number(size.split('-')[1]?.replace('mm', ''))
  if (!Number.isFinite(max)) return null
  if (max <= 150) return '0-150'
  if (max <= 300) return '150-300'
  return '300+'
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
