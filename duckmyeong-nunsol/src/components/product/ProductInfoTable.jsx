import { Box } from '@mui/material'
import QuantityStepper from '../common/QuantityStepper'

const HIGHLIGHT_LABEL_BG = '#FFF4ED' // 강조 항목 이름 칸 (예: 권장가격) - 연한 살구색
const HIGHLIGHT_VALUE_BG = '#FFF4ED' // 강조 내용 칸 (예: 가격) - 연한 살구색
const LABEL_BG = '#fff' // 회색 테마 없이 흰색으로 통일
const BORDER = '1px solid #E5E7EB'

// 표 한 칸 (항목명 dt + 내용 dd)
// 넓은 화면: 한 줄에 2쌍(4칸) / 좁은 화면: 한 줄에 1쌍(2칸)
// isWide: 한 줄 전체를 차지 / isHighlight: 가격처럼 강조할 칸 / dense: 항상 1쌍(2칸)으로 좁게
const InfoCell = ({ label, children, isWide, isHighlight, dense }) => (
  <>
    <Box
      component="dt"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 1,
        py: 1,
        bgcolor: isHighlight ? HIGHLIGHT_LABEL_BG : LABEL_BG,
        fontWeight: 700,
        fontSize: '0.8125rem',
        textAlign: 'center',
        wordBreak: 'keep-all',
        borderRight: BORDER,
        borderBottom: BORDER,
      }}
    >
      {label}
    </Box>
    <Box
      component="dd"
      sx={{
        m: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 1.5,
        py: 1,
        minHeight: 40,
        fontSize: '0.8125rem',
        textAlign: 'center',
        wordBreak: 'keep-all',
        bgcolor: isHighlight ? HIGHLIGHT_VALUE_BG : '#fff',
        borderRight: BORDER,
        borderBottom: BORDER,
        gridColumn: isWide && !dense ? { md: 'span 3' } : undefined,
      }}
    >
      {children}
    </Box>
  </>
)

// 상세 페이지 오른쪽의 제품 정보 표 (기존 쇼핑몰 상세페이지와 같은 항목·순서)
// price가 null이면 '가격문의'로 표시
// dense: 미니 카탈로그 팝업처럼 좁은 칸 안에 넣을 때 (화면 폭과 상관없이 1쌍씩 세로로)
const ProductInfoTable = ({ product, quantity, onChangeQuantity, dense }) => {
  const isQuoteOnly = product.price === null
  const total = isQuoteOnly ? null : product.price * quantity

  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        display: 'grid',
        gridTemplateColumns: dense ? '96px 1fr' : { xs: '96px 1fr', md: '110px 1fr 110px 1fr' },
        borderTop: BORDER,
        borderLeft: BORDER,
      }}
    >
      <InfoCell label="제품코드" dense={dense}>{product.code}</InfoCell>
      <InfoCell label="권장가격" dense={dense}>
        <Box component="strong" sx={{ color: 'primary.main', fontSize: '0.9375rem' }}>
          {isQuoteOnly ? '가격문의' : `${product.price.toLocaleString()}원`}
        </Box>
      </InfoCell>
      <InfoCell label="규격" dense={dense}>{product.size}</InfoCell>
      <InfoCell label="로그인 가격" dense={dense}>로그인 후 가격 확인</InfoCell>
      <InfoCell label="분해능/급수" dense={dense}>{product.resolution}</InfoCell>
      <InfoCell label="정도" dense={dense}>{product.accuracy}</InfoCell>
      <InfoCell label="구매수량" isHighlight dense={dense}>
        <QuantityStepper value={quantity} name={product.name} onChange={onChangeQuantity} />
      </InfoCell>
      <InfoCell label="총 합계금액" isHighlight dense={dense}>
        <Box component="strong" aria-live="polite">
          {isQuoteOnly ? '견적 후 안내' : `${total.toLocaleString()}원`}
        </Box>
      </InfoCell>
    </Box>
  )
}

export default ProductInfoTable
