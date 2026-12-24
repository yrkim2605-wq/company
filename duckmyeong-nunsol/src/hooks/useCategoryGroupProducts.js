import { useEffect, useState } from 'react'
import { CATEGORY_LIST_PAGES } from '../constants/categoryList'
import { LEVEL2_MERGE_SOURCES, LEVEL2_SPLIT_FROM } from '../constants/megaMenu'
import { BRANDS } from '../constants/siteData'
import { mergeCategoryPages, normalizeCategoryPage, splitCategoryPage } from '../utils/categoryPage'

// 제조사 이름 표기가 데이터마다 달라서(예: 'mitutoyo' / 'Mitutoyo') 소문자 기준으로 하나로 합침
const canonicalBrand = (brand) => {
  const known = BRANDS.find((item) => item.id === brand.toLowerCase())
  return known ? known.id : brand
}

// 2차 분류 여러 개(ids)의 상품을 한 번에 불러와 하나로 합침 (1차 분류 페이지의 '전체 상품' 목록용)
// 직접 손본 페이지(constants/categoryList.js)는 바로 쓰고, 나머지는 자동 수집 데이터 파일을 불러옴
// 반환: { status: 'loading' | 'ready', products, filters }
const useCategoryGroupProducts = (ids) => {
  const key = ids.join(',')
  const [state, setState] = useState({ key: null, status: 'loading', products: [] })

  useEffect(() => {
    let isCancelled = false
    setState({ key, status: 'loading', products: [] })

    // 쪼개진 가상 분류(megaMenu.js의 LEVEL2_SPLIT_FROM)는 원래 분류 파일을 가져와 그 칸만 잘라냄.
    // 원래 분류가 다른 분류들과 합쳐진 곳이기도 하면(LEVEL2_MERGE_SOURCES, 예: 핀/링/한계 게이지 c020)
    // 합쳐지는 분류까지 같이 가져와 먼저 병합한 뒤에 쪼갬
    const loadPage = (pageId) =>
      CATEGORY_LIST_PAGES[pageId]
        ? Promise.resolve(CATEGORY_LIST_PAGES[pageId])
        : fetch(`${import.meta.env.BASE_URL}data/categories/${pageId}.json`)
            .then((response) => (response.ok ? response.json() : null))
            .then((data) => (data ? normalizeCategoryPage(data) : null))
            .catch(() => null)
    Promise.all(
      ids.map((id) => {
        const splitInfo = LEVEL2_SPLIT_FROM[id]
        const realId = splitInfo?.sourceId ?? id
        const mergeSourceIds = splitInfo ? (LEVEL2_MERGE_SOURCES[realId] ?? []) : []
        return Promise.all([loadPage(realId), ...mergeSourceIds.map(loadPage)]).then(([base, ...extras]) => {
          if (!base) return null
          const validExtras = extras.filter(Boolean)
          const merged = validExtras.length > 0 ? mergeCategoryPages(base, validExtras) : base
          return splitInfo ? splitCategoryPage(merged, splitInfo) : merged
        })
      }),
    ).then((pages) => {
      if (isCancelled) return
      const products = pages
        .filter(Boolean)
        .flatMap((page) => page.products.map((product) => ({ ...product, sourceItemId: page.id })))
        .map((product) => (product.brand ? { ...product, brand: canonicalBrand(product.brand) } : product))
      setState({ key, status: 'ready', products })
    })

    return () => {
      isCancelled = true
    }
  }, [key])

  if (state.key !== key) return { status: 'loading', products: [] }
  return state
}

export default useCategoryGroupProducts
