// 기존 덕명눈솔 쇼핑몰(mitutoyosquare.com)의 분류·상품 정보를 읽어서 사이트 데이터 파일을 만드는 스크립트
//
// 실행: node scripts/scrape-categories.mjs            (모자란 페이지는 인터넷에서 받음)
//       node scripts/scrape-categories.mjs --cache-only (저장된 페이지만 사용, 모자란 분류는 건너뜀)
//   (받은 HTML은 scripts/.cache 에 저장해서, 다시 실행하면 인터넷에서 새로 받지 않음. 새로 받으려면 .cache 폴더를 지우기)
//
// 만드는 파일
//   src/constants/categoryTree.json        : 1차 → 2차 분류 목록 (메가메뉴에서 사용)
//   public/data/categories/{2차 id}.json   : 2차 분류 페이지 데이터 (3차 분류 + 상품 목록). 페이지를 열 때 불러옴
//
// 분류 번호 규칙 (기존 쇼핑몰 주소 list-{번호})
//   1차 = 2자리(예: 40), 2차 = 4자리(4010), 3차 = 6자리(401010)
//   상품 번호(예: 401010001)의 앞 6자리가 3차 분류 번호

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CACHE_DIR = join(ROOT, 'scripts', '.cache')
const TREE_FILE = join(ROOT, 'src', 'constants', 'categoryTree.json')
const PAGE_DIR = join(ROOT, 'public', 'data', 'categories')
const BASE = 'https://mitutoyosquare.com'

// 1차 분류 번호 (메가메뉴 순서와 같음)
const LEVEL1_IDS = ['10', '20', '30', '40', '50', '60', '70', '80', '90', 'a0', 'b0', 'c0', 'd0', 'e0', 'f0', 'g0', 'h0', 'i0', 'j0', 'k0', 'l0', 'm0', 'n0']
const MAX_PAGES = 30 // 한 분류에서 읽을 최대 페이지 수 (무한 반복 방지)
const DELAY_MS = 300 // 기존 사이트에 부담을 주지 않도록 요청 사이에 쉼

// --cache-only: 인터넷에서 새로 받지 않고 이미 저장된 페이지만으로 만듦
//   저장된 페이지가 모자란 분류는 통째로 건너뜀 (상품이 일부만 들어가지 않도록)
const CACHE_ONLY = process.argv.includes('--cache-only')

class CacheMissError extends Error {}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// 페이지 HTML 받기 (한 번 받은 건 저장해 두고 다시 씀)
const fetchHtml = async (path) => {
  const cacheFile = join(CACHE_DIR, `${path.replace(/[^0-9a-z-]/gi, '_')}.html`)
  try {
    return await readFile(cacheFile, 'utf8')
  } catch {
    // 저장된 게 없으면 새로 받음
  }
  if (CACHE_ONLY) throw new CacheMissError(path)
  await sleep(DELAY_MS)
  const response = await fetch(`${BASE}${path}`)
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
  const html = await response.text()
  await writeFile(cacheFile, html)
  return html
}

const decode = (text) =>
  text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()

// <title>디지매틱-표준외측 상품리스트 | ...</title> → '디지매틱-표준외측'
const getTitle = (html) => decode(html.match(/<title>([^<|]*)/)?.[1] ?? '').replace(/\s*상품리스트\s*$/, '')

// 이 페이지에서 바로 아래 단계 분류 번호들 (예: list-40 페이지 → 4010, 4020 ...)
const getChildIds = (html, parentId) => {
  const pattern = new RegExp(`/shop/list-(${parentId}[0-9a-z]{2})["?]`, 'g')
  return [...new Set([...html.matchAll(pattern)].map((match) => match[1]))]
}

// 상품 칸 하나씩 잘라서 정보 뽑기
const parseProducts = (html) => {
  const blocks = html.split('<div class="item-list"').slice(1)
  return blocks
    .map((block) => {
      const itemId = block.match(/\/shop\/([0-9a-z]+)"/i)?.[1]
      if (!itemId) return null
      const image = block.match(/<img src="([^"]+)"[^>]*width="\d+"/)?.[1] ?? null
      const brand = block.match(/\/img\/shop\/brand\/([^".]+)\.png/)?.[1] ?? null
      const code = decode(block.match(/<span style="color:#A40000;">\[([^\]]*)\]<\/span>/)?.[1] ?? '')
      const name = decode(block.match(/<br>\s*([^<]+?)\s*<\/a>\s*<\/h4>/)?.[1] ?? '')
      const priceText = decode(block.match(/class="title-price">([^<]*)</)?.[1] ?? '')
      const priceNumber = Number(priceText.replace(/[^0-9]/g, ''))
      const stock = decode(block.match(/class="title-price">[^<]*<\/span>\s*<span[^>]*>([^<]*)</)?.[1] ?? '')
      const badges = [...block.matchAll(/class="shop-rgba-[a-z]+ rgba-banner">([^<]*)</g)].map((match) => decode(match[1]))
      // 사양 칸: 앞에 주석으로 숨긴 빈 칸(<!-- <div class="product-info"></div> -->)이 있어서, style이 붙은 진짜 칸을 찾음
      const infoText = decode((block.match(/<div class="product-info"\s+style="[^"]*">([\s\S]*?)<\/div>/)?.[1] ?? '').replace(/<[^>]+>/g, ' '))
      // '규격 : 0-25mm | 분해능/급수 : 0.001 | ...' → [{ label, value }]
      const specs = infoText
        .split('|')
        .map((part) => part.split(' : '))
        .filter((pair) => pair.length >= 2)
        .map(([label, ...rest]) => ({ label: label.trim(), value: rest.join(' : ').trim() }))
        .filter((spec) => spec.value)
      return {
        id: itemId,
        code,
        name,
        price: priceNumber > 0 ? priceNumber : null,
        stock,
        badges,
        brand,
        image: image && image.startsWith('/') ? `${BASE}${image}` : image,
        specs,
        subId: null, // 3차 분류: 아래 main에서 3차 분류 페이지에 실제로 올라온 상품을 보고 채움
      }
    })
    .filter(Boolean)
}

// 한 분류의 모든 페이지 상품 읽기
const getAllProducts = async (listId) => {
  const products = []
  const seen = new Set()
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const html = await fetchHtml(`/shop/list-${listId}?page=${page}`)
    const fresh = parseProducts(html).filter((product) => !seen.has(product.id))
    if (fresh.length === 0) break
    fresh.forEach((product) => seen.add(product.id))
    products.push(...fresh)
  }
  return products
}

// 2차 분류 하나: 3차 분류 + 상품을 모아 페이지 파일을 쓰고, 메뉴용 정보를 돌려줌
const buildLevel2 = async (level1Id, level2Id) => {
  const level2Html = await fetchHtml(`/shop/list-${level2Id}`)
  const title = getTitle(level2Html)
  const subCategories = []
  const level3Products = new Map() // 상품 id → { 상품, 올라와 있는 3차 분류 }
  for (const level3Id of getChildIds(level2Html, level2Id)) {
    const level3Html = await fetchHtml(`/shop/list-${level3Id}`)
    subCategories.push({ id: level3Id, name: getTitle(level3Html), image: `${BASE}/img/shop/category/${level3Id}.jpg` })
    for (const product of await getAllProducts(level3Id)) {
      if (!level3Products.has(product.id)) level3Products.set(product.id, { ...product, subId: level3Id })
    }
  }
  // 2차 페이지 상품 + 3차 페이지에만 있는 상품 (2차 페이지에 상품이 없는 분류도 있음, 예: 3030 디지매틱 솔라형)
  // 상품 번호 앞자리는 실제 분류와 다를 때가 있어서(예: 1020 분류에 101010… 상품) 3차 분류는 올라와 있는 페이지로 정함
  const level2Products = (await getAllProducts(level2Id)).map((product) => ({ ...product, subId: level3Products.get(product.id)?.subId ?? null }))
  const level2Ids = new Set(level2Products.map((product) => product.id))
  const products = [...level2Products, ...[...level3Products.values()].filter((product) => !level2Ids.has(product.id))]

  await writeFile(join(PAGE_DIR, `${level2Id}.json`), JSON.stringify({ id: level2Id, parentId: level1Id, title, subCategories, products }))
  console.log(`${level2Id} ${title}: 3차 ${subCategories.length}개, 상품 ${products.length}개`)
  return { id: level2Id, name: title, image: `${BASE}/img/shop/category/${level2Id}.jpg`, productCount: products.length }
}

const main = async () => {
  await mkdir(CACHE_DIR, { recursive: true })
  await mkdir(PAGE_DIR, { recursive: true })
  const tree = []
  let productCount = 0

  const skipped = []

  for (const level1Id of LEVEL1_IDS) {
    let level1Html
    try {
      level1Html = await fetchHtml(`/shop/list-${level1Id}`)
    } catch (error) {
      if (!(error instanceof CacheMissError)) throw error
      skipped.push(level1Id)
      tree.push({ id: level1Id, name: '', children: [] })
      continue
    }
    const children = []

    for (const level2Id of getChildIds(level1Html, level1Id)) {
      try {
        const child = await buildLevel2(level1Id, level2Id)
        productCount += child.productCount
        children.push(child)
      } catch (error) {
        if (!(error instanceof CacheMissError)) throw error
        skipped.push(level2Id)
      }
    }

    tree.push({ id: level1Id, name: getTitle(level1Html), children })
  }

  if (skipped.length > 0) console.log(`
저장된 페이지가 모자라 건너뜀(${skipped.length}개): ${skipped.join(' ')}`)
  await writeFile(TREE_FILE, `${JSON.stringify(tree, null, 2)}\n`)
  const level2Count = tree.reduce((sum, level1) => sum + level1.children.length, 0)
  console.log(`\n완료: 1차 ${tree.length}개, 2차 ${level2Count}개, 상품 ${productCount}개`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
