import { useEffect, useState } from 'react'
import { CATEGORY_LIST_PAGES } from '../constants/categoryList'
import { findLevel2 } from '../constants/megaMenu'
import { normalizeCategoryPage } from '../utils/categoryPage'

// 2차 분류 페이지 데이터 가져오기
//   직접 손본 페이지(constants/categoryList.js)가 있으면 그걸 바로 쓰고,
//   없으면 자동 수집한 데이터 파일(public/data/categories/{id}.json)을 불러옴
// 반환: { status: 'ready' | 'loading' | 'error' | 'notFound', page }
const useCategoryPage = (listId) => {
  const staticPage = CATEGORY_LIST_PAGES[listId]
  const isKnown = Boolean(staticPage || findLevel2(listId))
  const [result, setResult] = useState({ listId: null, status: 'loading', page: null })

  useEffect(() => {
    if (staticPage || !isKnown) return undefined
    let isCancelled = false
    // base가 './'라서 index.html 기준 상대 경로로 불러옴 (GitHub Pages 하위 경로에서도 동작)
    fetch(`${import.meta.env.BASE_URL}data/categories/${listId}.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then((data) => {
        if (!isCancelled) setResult({ listId, status: 'ready', page: normalizeCategoryPage(data) })
      })
      .catch(() => {
        if (!isCancelled) setResult({ listId, status: 'error', page: null })
      })
    return () => {
      isCancelled = true
    }
  }, [listId, staticPage, isKnown])

  if (staticPage) return { status: 'ready', page: staticPage }
  if (!isKnown) return { status: 'notFound', page: null }
  // 다른 분류로 넘어간 직후에는 이전 결과 대신 '불러오는 중'
  if (result.listId !== listId) return { status: 'loading', page: null }
  return result
}

export default useCategoryPage
