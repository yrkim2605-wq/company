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

export const normalizeCategoryPage = (data) => {
  const products = data.products.map((product) => ({
    ...product,
    badges: normalizeBadges(product.badges),
    specs: pickSpecs(product.specs), // 카드에 보여줄 2줄
    allSpecs: product.specs, // 상세 페이지 정보 표에 쓰는 전체 사양
    detailPath: `/category/${data.id}/${product.id}`, // 카드를 누르면 상세 페이지로
  }))

  const brands = uniqueOptions(products.map((product) => product.brand))
  const stocks = uniqueOptions(products.map((product) => product.stock))
  const filters = [
    {
      key: 'brand',
      label: '제조사',
      options: brands.map((brand) => ({ value: brand, label: brand, logo: LOGO_BRANDS[brand.toLowerCase()] })),
    },
    { key: 'stock', label: '재고', options: stocks.map((stock) => ({ value: stock, label: stock })) },
  ].filter((filter) => filter.options.length > 0)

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
    filters,
    products,
  }
}
