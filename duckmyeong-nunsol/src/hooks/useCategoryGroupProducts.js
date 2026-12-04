import { useEffect, useState } from 'react'
import { CATEGORY_LIST_PAGES } from '../constants/categoryList'
import { BRANDS } from '../constants/siteData'
import { normalizeCategoryPage } from '../utils/categoryPage'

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

    Promise.all(
      ids.map((id) => {
        if (CATEGORY_LIST_PAGES[id]) return Promise.resolve(CATEGORY_LIST_PAGES[id])
        return fetch(`${import.meta.env.BASE_URL}data/categories/${id}.json`)
          .then((response) => (response.ok ? response.json() : null))
          .then((data) => (data ? normalizeCategoryPage(data) : null))
          .catch(() => null)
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
