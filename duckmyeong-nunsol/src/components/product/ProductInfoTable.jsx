import { Box, ButtonBase } from '@mui/material'
import QuantityStepper from '../common/QuantityStepper'
import useNavAction from '../../hooks/useNavAction'

// 기능/특징 박스도 연주황이라 회색 배경까지 있으면 표가 번잡해 보인다는 2026-12-21 피드백으로 배경색은
// 빼고, 구매수량/합계금액 칸은 테두리를 조금 더 진하게 해서 최소한의 구분만 남김
const LABEL_BG = '#fff'
const BORDER = '1px solid #E5E7EB'
const HIGHLIGHT_BORDER = '1px solid #D1D5DB'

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
        bgcolor: LABEL_BG,
        fontWeight: 700,
        fontSize: '0.8125rem',
        textAlign: 'center',
        wordBreak: 'keep-all',
        borderRight: isHighlight ? HIGHLIGHT_BORDER : BORDER,
        borderBottom: isHighlight ? HIGHLIGHT_BORDER : BORDER,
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
        bgcolor: '#fff',
        borderRight: isHighlight ? HIGHLIGHT_BORDER : BORDER,
        borderBottom: isHighlight ? HIGHLIGHT_BORDER : BORDER,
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
  const handleNavAction = useNavAction()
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
      {/* 실제 값이 아니라 안내 문구라서, 다른 칸과 헷갈리지 않게 회색 이탤릭으로 구분 — 2026-12-21 피드백.
          누르면 헤더의 로그인 버튼과 같은 동작(로그인 화면이 따로 없어 '준비 중' 안내) */}
      <InfoCell label="로그인 가격" dense={dense}>
        <ButtonBase
          onClick={() => handleNavAction({ id: 'login', action: { type: 'soon' } })}
          sx={{ color: 'text.secondary', fontStyle: 'italic', fontSize: 'inherit', textDecoration: 'underline', textUnderlineOffset: '2px' }}
        >
          로그인 후 가격 확인
        </ButtonBase>
      </InfoCell>
      <InfoCell label="분해능/급수" dense={dense}>{product.resolution}</InfoCell>
      <InfoCell label="정도" dense={dense}>{product.accuracy}</InfoCell>
      <InfoCell label="구매수량" isHighlight dense={dense}>
        <QuantityStepper value={quantity} name={product.name} onChange={onChangeQuantity} />
      </InfoCell>
      <InfoCell label="총 합계금액" isHighlight dense={dense}>
        <Box component="strong" aria-live="polite" sx={{ fontSize: '0.9375rem' }}>
          {isQuoteOnly ? '견적 후 안내' : `${total.toLocaleString()}원`}
        </Box>
      </InfoCell>
    </Box>
  )
}

export default ProductInfoTable
