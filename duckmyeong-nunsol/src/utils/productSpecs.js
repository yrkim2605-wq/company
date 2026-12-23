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
