// 상품의 specs(사양) 배열에서 값을 찾거나, 방수·데이터출력 여부를 판단하는 공통 로직
// (상세 페이지와 분류 목록 페이지 필터가 같은 기준을 쓰도록 여기 하나로 모음)

export const findSpec = (specs, labels) => specs?.find((spec) => labels.includes(spec.label))?.value ?? '-'

// 방수(IP 등급)·데이터 출력(SPC) 여부: 분해능/급수 값이나 '기능/특징·용도·참고'에 적힌 표시로 판단.
// 이름에 '방수'·'출력'·'고정도'가 들어간 경우도 방수 제품으로 봄(293-100-20처럼 IP 표시 없이
// 고정도 상품도 방수인 경우가 있음) — 2026-12-21 피드백으로 상품명 뒤에 방수O/X·출력O/X 표시
const WATERPROOF_PATTERN = /IP\d{2}/i
export const hasWaterproof = (resolution, feature, name) =>
  WATERPROOF_PATTERN.test(`${resolution ?? ''} ${feature ?? ''}`) || name.includes('방수') || name.includes('고정도')
export const hasOutput = (resolution, feature, name) => /SPC/i.test(`${resolution ?? ''} ${feature ?? ''}`) || name.includes('출력')

// 여러 상품을 묶은 카드(내측/보어 측정(60) 세부 분류 등)에서, '규격' 값들을 다 모아 전체 측정범위
// 하나로 보여줌(예: 6-8mm~275-300mm인 상품들 → '6~300mm') — 사장님 레퍼런스처럼 2026-12-28 피드백.
// '마스터링·셋팅 링(177)'처럼 범위가 아니라 낱값(⌀1.00, 1mm 등)만 있는 분류도 있어서, 그런 값은 낱값
// 하나를 최소·최대 양쪽에 다 반영함(예: ⌀1.00~⌀200.00인 상품들 → '1~200mm')
const RANGE_PATTERN = /^[^\d]*([\d.]+)\s*(?:-\s*([\d.]+))?\s*([a-zA-Z]*)$/
export const getRangeText = (products) => {
  let min = null
  let max = null
  let unit = ''
  products.forEach((product) => {
    const value = findSpec(product.allSpecs ?? product.specs, ['규격', '측정범위'])
    const match = RANGE_PATTERN.exec(value)
    if (!match) return
    const low = Number(match[1])
    const high = match[2] ? Number(match[2]) : low
    if (min === null || low < min) min = low
    if (max === null || high > max) max = high
    if (match[3]) unit = match[3]
  })
  return min !== null ? `${min}~${max}${unit || 'mm'}` : null
}
