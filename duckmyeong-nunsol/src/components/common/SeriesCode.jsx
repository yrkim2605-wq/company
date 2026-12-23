import { useLayoutEffect, useRef, useState } from 'react'
import { Typography } from '@mui/material'

// 코드가 (maxItems+1)개 이상이면 카드마다 몇 개까지 보이는지 들쭉날쭉하지 않도록 무조건 maxItems개까지만
// 보여주고 '…'을 붙임. maxItems 이하일 때는 실제 보이는 칸 너비(px)를 재서, 중간에 잘리지 않도록 온전히
// 들어가는 것까지만 넣고 '…'을 붙임(글자 수로 어림잡으면 카드 너비가 바뀔 때(화면 크기별 칸 수가 다름)
// 안 맞을 수 있어서 직접 캔버스로 글자 폭을 잼)
// maxItems를 Infinity로 주면 개수 제한 없이 실제 너비가 허용하는 만큼 다 보여줌 — 나사게이지(SHS)처럼
// 코드가 'UNC#2'→'2'로 짧아져서 원래 3개 제한보다 훨씬 많이 들어갈 자리가 남는 경우를 위한 옵션
// (2026-12-23 피드백: "생략 안 해도 칸이 훨씬 많이 남지 않아?")
let measureCanvas = null
const fitSeriesCodeText = (codes, maxWidth, font, maxItems = 3) => {
  if (codes.length === 0) return ''
  const capped = Number.isFinite(maxItems) && codes.length > maxItems ? codes.slice(0, maxItems) : codes
  const suffix = capped.length < codes.length ? ' …' : ''
  measureCanvas ??= document.createElement('canvas')
  const ctx = measureCanvas.getContext('2d')
  ctx.font = font
  let result = capped[0]
  for (let i = 1; i < capped.length; i += 1) {
    const next = `${result}, ${capped[i]}`
    if (ctx.measureText(next + suffix).width > maxWidth) return `${result} …`
    result = next
  }
  return result + suffix
}

// 그 분류 상품들의 코드를 한 줄 보조 정보로 (다 안 들어가면 코드 단위로만 줄이고 …을 붙임)
// CategoryGroupPage(2차 분류 카드)·CategoryListPage(3차 분류 버튼)가 같이 씀
const SeriesCode = ({ codes, sx, maxItems = 3 }) => {
  const ref = useRef(null)
  const [text, setText] = useState('')

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || codes.length === 0) {
      setText('')
      return undefined
    }
    const measure = () => {
      const font = window.getComputedStyle(el).font
      setText(fitSeriesCodeText(codes, el.clientWidth, font, maxItems))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [codes, maxItems])

  // 코드가 없어도 이 줄 높이만큼은 그대로 차지하게 함 (카드마다 높이가 들쭉날쭉해지지 않도록)
  return (
    <Typography ref={ref} sx={{ fontSize: '0.75rem', color: 'text.secondary', whiteSpace: 'nowrap', overflow: 'hidden', ...sx }}>
      {text || ' '}
    </Typography>
  )
}

export default SeriesCode
