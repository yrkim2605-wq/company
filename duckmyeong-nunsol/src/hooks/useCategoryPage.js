import { useEffect, useState } from 'react'
import { CATEGORY_LIST_PAGES } from '../constants/categoryList'
import { LEVEL2_MERGE_SOURCES, LEVEL2_RENAME, LEVEL2_SPLIT_FROM, findLevel2, stripRedundantSubName } from '../constants/megaMenu'
import { mergeCategoryPages, normalizeCategoryPage, splitCategoryPage } from '../utils/categoryPage'

// 기존 쇼핑몰 2차 분류 이름 대신, 디자인 피드백으로 바뀐 이름(megaMenu.js의 LEVEL2_RENAME)을 보여줌.
// 3차 분류(세부 분류) 이름에도 이 2차 분류 이름과 겹치는 글자가 있으면 함께 빼줌
const applyRename = (page) => {
  const title = LEVEL2_RENAME[page.id] ?? page.title
  return {
    ...page,
    title,
    subCategories: page.subCategories.map((sub) => ({ ...sub, name: stripRedundantSubName(sub.name, title, page.id) })),
  }
}

// 합쳐지는 분류가 없는 listId일 때 쓰는 고정된 빈 배열 (매번 새 배열이면 useEffect가 렌더마다 다시 돎)
const NO_MERGE_SOURCES = []

// id 하나의 분류 페이지 데이터를 가져옴 (직접 손본 페이지가 있으면 그대로, 없으면 자동 수집 데이터 파일을 fetch)
// base가 './'라서 index.html 기준 상대 경로로 불러옴 (GitHub Pages 하위 경로에서도 동작)
// 쪼개진 가상 분류(megaMenu.js의 LEVEL2_SPLIT_FROM)면 원래 분류를 fetch한 뒤 그 칸만 잘라냄.
// 원래 분류가 다른 분류들과 합쳐진 곳(LEVEL2_MERGE_SOURCES)이기도 하면(예: 핀/링/한계 게이지 c020),
// 합쳐지는 분류까지 같이 fetch해서 먼저 병합한 뒤에 쪼갬 — 안 그러면 합쳐지는 분류(c030·c040) 쪽
// subId를 가진 상품이 통째로 빠짐
const fetchPage = (id) => {
  const splitInfo = LEVEL2_SPLIT_FROM[id]
  if (splitInfo) {
    const mergeSourceIds = LEVEL2_MERGE_SOURCES[splitInfo.sourceId] ?? NO_MERGE_SOURCES
    return Promise.all([fetchPage(splitInfo.sourceId), ...mergeSourceIds.map(fetchPage)]).then(([base, ...extras]) =>
      splitCategoryPage(extras.length > 0 ? mergeCategoryPages(base, extras) : base, splitInfo),
    )
  }
  const staticPage = CATEGORY_LIST_PAGES[id]
  if (staticPage) return Promise.resolve(staticPage)
  return fetch(`${import.meta.env.BASE_URL}data/categories/${id}.json`)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return response.json()
    })
    .then(normalizeCategoryPage)
}

// 2차 분류 페이지 데이터 가져오기. 합쳐진 분류(megaMenu.js의 LEVEL2_MERGE_SOURCES)면 합쳐지는 분류들도 같이 가져와 하나로 합침
// 반환: { status: 'ready' | 'loading' | 'error' | 'notFound', page }
const useCategoryPage = (listId) => {
  const staticPage = CATEGORY_LIST_PAGES[listId]
  const mergeSourceIds = LEVEL2_MERGE_SOURCES[listId] ?? NO_MERGE_SOURCES
  const isMerged = mergeSourceIds.length > 0
  const isKnown = Boolean(staticPage || findLevel2(listId))
  const [result, setResult] = useState({ listId: null, status: 'loading', page: null })

  useEffect(() => {
    if ((staticPage && !isMerged) || !isKnown) return undefined
    let isCancelled = false
    Promise.all([fetchPage(listId), ...mergeSourceIds.map(fetchPage)])
      .then(([base, ...extras]) => {
        if (isCancelled) return
        const page = extras.length > 0 ? mergeCategoryPages(base, extras) : base
        setResult({ listId, status: 'ready', page: applyRename(page) })
      })
      .catch(() => {
        if (!isCancelled) setResult({ listId, status: 'error', page: null })
      })
    return () => {
      isCancelled = true
    }
  }, [listId, staticPage, isKnown, isMerged, mergeSourceIds])

  if (staticPage && !isMerged) return { status: 'ready', page: applyRename(staticPage) }
  if (!isKnown) return { status: 'notFound', page: null }
  // 다른 분류로 넘어간 직후에는 이전 결과 대신 '불러오는 중'
  if (result.listId !== listId) return { status: 'loading', page: null }
  return result
}

export default useCategoryPage
