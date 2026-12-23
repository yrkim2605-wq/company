import { useRef, useState } from 'react'
import { Box } from '@mui/material'

const LENS_SIZE = 200 // 돋보기 지름(px)
const MAGNIFY = 2.5 // 화면에 보이는 사진 대비 몇 배로 크게 볼지

// 상품 사진 + 돋보기: 마우스를 올리면 커서 위치를 동그란 렌즈로 확대해서 보여줌
// zoom: 사진 자체를 확대해서 보여주는 배율 (여백이 넓은 사진용, 1 = 원래 크기)
// 터치 화면에는 마우스 올리기가 없어서 돋보기는 마우스에서만 동작
const ProductImageZoom = ({ src, alt, zoom = 1 }) => {
  const boxRef = useRef(null)
  const [naturalSize, setNaturalSize] = useState(null)
  const [lens, setLens] = useState(null) // { x, y, bgX, bgY, bgWidth, bgHeight }

  const handlePointerMove = (event) => {
    if (event.pointerType !== 'mouse' || !naturalSize || !boxRef.current) return
    const rect = boxRef.current.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    // 화면에 실제로 그려진 사진의 크기와 위치 계산 (objectFit: contain → 가운데 기준 zoom배 확대)
    const fit = Math.min(rect.width / naturalSize.width, rect.height / naturalSize.height)
    const shownWidth = naturalSize.width * fit * zoom
    const shownHeight = naturalSize.height * fit * zoom
    const left = (rect.width - shownWidth) / 2
    const top = (rect.height - shownHeight) / 2

    // 커서가 사진의 몇 % 지점에 있는지 → 렌즈 배경을 그만큼 옮겨서 커서 아래가 렌즈 가운데 오게 함
    const ratioX = (x - left) / shownWidth
    const ratioY = (y - top) / shownHeight
    const bgWidth = shownWidth * MAGNIFY
    const bgHeight = shownHeight * MAGNIFY

    setLens({
      x,
      y,
      bgX: LENS_SIZE / 2 - ratioX * bgWidth,
      bgY: LENS_SIZE / 2 - ratioY * bgHeight,
      bgWidth,
      bgHeight,
    })
  }

  return (
    <Box
      ref={boxRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setLens(null)}
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        cursor: naturalSize ? 'zoom-in' : 'default',
        // 사진 옆 아이콘(돋보기/카탈로그 등)을 빠르게 여러 번 누르면 더블클릭으로 인식돼서 사진이
        // 파랗게 선택 표시되는 문제 — 미니 카탈로그 뷰어와 같은 원인이라 똑같이 꺼둠 (2026-12-23 피드백)
        userSelect: 'none',
      }}
    >
      <Box
        component="img"
        src={src}
        alt={alt}
        draggable={false}
        onLoad={(event) => setNaturalSize({ width: event.target.naturalWidth, height: event.target.naturalHeight })}
        sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${zoom})` }}
      />
      {lens && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            left: lens.x - LENS_SIZE / 2,
            top: lens.y - LENS_SIZE / 2,
            width: LENS_SIZE,
            height: LENS_SIZE,
            borderRadius: '50%',
            border: '3px solid #fff',
            boxShadow: '0 0 0 1px rgba(0,0,0,0.15), 0 8px 24px rgba(0,0,0,0.25)',
            backgroundColor: '#fff',
            backgroundImage: `url(${src})`,
            backgroundRepeat: 'no-repeat',
            backgroundSize: `${lens.bgWidth}px ${lens.bgHeight}px`,
            backgroundPosition: `${lens.bgX}px ${lens.bgY}px`,
            pointerEvents: 'none', // 렌즈가 마우스 움직임을 가로채지 않게
          }}
        />
      )}
    </Box>
  )
}

export default ProductImageZoom
