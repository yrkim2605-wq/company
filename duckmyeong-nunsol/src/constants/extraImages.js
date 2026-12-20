// 상품 이미지 하단에 추가로 보여줄 보조 사진 (2026-12-18 피드백)
// 디지매틱 토크조정 마이크로미터(227 시리즈)는 카탈로그 2페이지(k7b012)에 있는
// '측정력 조정 장치' 사진을 상품 이미지 바로 아래에 추가로 보여줌
import forceAdjuster227 from '../assets/product/extra/227-force-adjuster.jpg'

const EXTRA_IMAGE_BY_CODE = {
  '227-201-20': forceAdjuster227,
  '227-203-20': forceAdjuster227,
  '227-205-20': forceAdjuster227,
  '227-206-20': forceAdjuster227,
  '227-207-20': forceAdjuster227,
  '227-221-20': forceAdjuster227,
  '227-223-20': forceAdjuster227,
}

export const getExtraImage = (code) => EXTRA_IMAGE_BY_CODE[code] ?? null
