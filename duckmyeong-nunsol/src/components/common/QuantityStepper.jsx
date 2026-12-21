import { useEffect, useState } from 'react'
import { Box, IconButton } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import { MAX_ORDER_QUANTITY } from '../../constants/siteData'

// 숫자만 남기고, 1~MAX_ORDER_QUANTITY 사이로 자름 (범위 밖이거나 숫자가 아니면 null)
const clampQuantity = (raw) => {
  const num = Number(raw.replace(/[^0-9]/g, ''))
  if (!Number.isFinite(num) || num < 1) return null
  return Math.min(num, MAX_ORDER_QUANTITY)
}

// 수량 조절 (− 입력칸 +): 장바구니와 견적 목록에서 같이 사용. 입력칸에 숫자를 직접 타이핑해도 바뀜
// (버튼으로만 1씩 조절하던 것을, 규격표의 구매수량에서 직접 입력도 되게 해 달라는 2026-12-21 피드백)
const QuantityStepper = ({ value, name, onChange }) => {
  const [text, setText] = useState(String(value))

  // 버튼 클릭 등으로 바깥에서 값이 바뀌면 입력칸도 그 값으로 맞춤
  useEffect(() => {
    setText(String(value))
  }, [value])

  const commit = () => {
    const clamped = clampQuantity(text)
    if (clamped === null) {
      setText(String(value)) // 빈 칸이거나 0 이하면 원래 값으로 되돌림
      return
    }
    setText(String(clamped))
    if (clamped !== value) onChange(clamped)
  }

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
      <IconButton size="small" aria-label={`${name} 수량 줄이기`} disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <RemoveIcon fontSize="small" />
      </IconButton>
      <Box
        component="input"
        type="text"
        inputMode="numeric"
        aria-label={`${name} 수량`}
        value={text}
        onChange={(event) => setText(event.target.value.replace(/[^0-9]/g, ''))}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
        sx={{
          width: 36,
          border: 'none',
          outline: 'none',
          bgcolor: 'transparent',
          textAlign: 'center',
          fontWeight: 700,
          font: 'inherit',
          color: 'inherit',
          // 브라우저 기본 위아래 화살표(스피너)는 버튼과 겹쳐 보여서 숨김
          MozAppearance: 'textfield',
          '&::-webkit-outer-spin-button, &::-webkit-inner-spin-button': { WebkitAppearance: 'none', margin: 0 },
        }}
      />
      <IconButton
        size="small"
        aria-label={`${name} 수량 늘리기`}
        disabled={value >= MAX_ORDER_QUANTITY}
        onClick={() => onChange(value + 1)}
      >
        <AddIcon fontSize="small" />
      </IconButton>
    </Box>
  )
}

export default QuantityStepper
