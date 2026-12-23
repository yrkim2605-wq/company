import { useEffect, useRef, useState } from 'react'
import { Box, Dialog, IconButton, Typography } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ZoomInIcon from '@mui/icons-material/ZoomIn'
import ZoomOutIcon from '@mui/icons-material/ZoomOut'

const ZOOM_STEPS = [1, 1.5, 2, 2.5] // 1 = 화면에 맞춤
const SWIPE_THRESHOLD = 50 // px, 이보다 많이 가로로 밀면 페이지 넘김으로 침
const TOP_BAR_HEIGHT = 44 // 상단 바 높이(px), 아래 topBarSx의 높이와 맞춰둠
const MOBILE_BREAKPOINT = 600 // MUI 'sm' 기준
const MIN_READABLE_WIDTH = 360 // px, 이보다 좁아지면 글씨를 읽을 수 없다고 보고 폭 기준으로 바꿈

// 네모 버튼 공통 모양 (어두운 배경 위 흰 아이콘)
// 확대/축소를 한계까지 눌러서 버튼이 바로 비활성화될 때 브라우저 기본 파란 포커스 테두리가
// 떠서 눈에 거슬린다는 2026-12-23 피드백으로 outline은 없애고, 포커스 표시는 은은한 배경으로 대신함
const barButtonSx = {
  color: '#fff',
  outline: 'none',
  '&:focus': { outline: 'none' },
  '&.Mui-focusVisible': { outline: 'none', backgroundColor: 'rgba(255,255,255,0.12)' },
  '&.Mui-disabled': { color: 'rgba(255,255,255,0.3)' },
}
const topBarSx = { height: TOP_BAR_HEIGHT, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, px: 2, bgcolor: '#1b1c1f', flexShrink: 0 }

// 사진의 실제 가로세로 비율에 맞춰 팝업 크기(px)를 계산함: 가로로 넓은 페이지도, 세로로 긴 페이지도
// 글씨가 작아지지 않도록 화면 안에서 최대한 크게 보여줌 (2026-12-17 피드백)
// 다만 사진이 지나치게 세로로 길면(여러 페이지가 한 장에 이어붙은 경우) 높이 기준으로만 맞추면
// 폭이 너무 좁아져 글씨를 아예 읽을 수 없게 됨 — 이때는 폭 기준으로 맞추고 세로 스크롤로 봄
const computeDialogSize = (natural) => {
  if (window.innerWidth < MOBILE_BREAKPOINT) return null // 모바일은 꽉 채움(100%)이라 계산 안 함

  const maxHeight = window.innerHeight * 0.9
  const maxWidth = window.innerWidth * 0.95
  const imageAreaMaxHeight = maxHeight - TOP_BAR_HEIGHT
  const aspect = natural.width / natural.height

  const heightFitWidth = imageAreaMaxHeight * aspect
  if (heightFitWidth >= MIN_READABLE_WIDTH) {
    let imageAreaHeight = imageAreaMaxHeight
    let width = heightFitWidth
    if (width > maxWidth) {
      width = maxWidth
      imageAreaHeight = width / aspect
    }
    return { width, height: imageAreaHeight + TOP_BAR_HEIGHT, fitMode: 'height' }
  }

  // 폭 기준: 읽기 편한 폭으로 고정하고, 넘치는 세로 길이는 스크롤로 봄
  const width = Math.min(maxWidth, MIN_READABLE_WIDTH)
  return { width, height: imageAreaMaxHeight + TOP_BAR_HEIGHT, fitMode: 'width' }
}

// 상품 카탈로그를 한 장씩 확대해서 보는 뷰어 (2026-12-17 피드백: 썸네일 미리보기 + 확대 뷰어 →
// 비율을 사진마다 다른 실제 가로세로 비율에 맞춤 → 넘기기는 키보드·스와이프도 되게 개선)
// 돋보기 아이콘, 상세 페이지의 카탈로그 썸네일 둘 다 이 뷰어를 씀
// images: 카탈로그 페이지 사진 배열, index: 지금 보는 페이지(null이면 닫힘), onChangeIndex: 페이지 넘김
const CatalogViewer = ({ images, index, onChangeIndex, onClose, title }) => {
  const [zoomStep, setZoomStep] = useState(0)
  // 세로로 긴 비율로 처음 뜨고, 사진이 로드되면 그 사진의 실제 비율로 다시 맞춤
  const [dialogSize, setDialogSize] = useState(() => computeDialogSize({ width: 3, height: 4 }))
  const [isDragging, setIsDragging] = useState(false)
  const touchStartX = useRef(null)
  const naturalRef = useRef(null)
  const scrollRef = useRef(null)
  const dragStateRef = useRef(null) // { startX, startY, scrollLeft, scrollTop }
  // 팝업 크기는 열 때 첫 페이지 비율로 한 번만 정하고 고정: 페이지마다 사진 비율이 달라서(카탈로그가
  // 여러 장 이어붙인 사진을 나눈 경우 등) 그때그때 다시 맞추면 넘길 때마다 창 크기가 바뀌어 거슬림
  // — 2026-12-23 피드백
  const sizeLockedRef = useRef(false)
  const wasOpenRef = useRef(false)
  const open = index !== null && images.length > 0

  // 페이지를 넘기면 확대 배율은 처음(화면에 맞춤)으로 되돌림
  const goTo = (next) => {
    if (next < 0 || next >= images.length) return
    setZoomStep(0)
    onChangeIndex(next)
  }

  // 열릴 때마다(새로 열 때) 크기를 다시 정할 수 있도록 잠금을 풀어줌
  useEffect(() => {
    if (open && !wasOpenRef.current) sizeLockedRef.current = false
    wasOpenRef.current = open
  }, [open])

  // 첫 페이지 사진이 로드되면 그 비율로 팝업 크기를 정하고, 그 다음 페이지부터는 다시 맞추지 않음
  const handleImageLoad = (event) => {
    if (sizeLockedRef.current) return
    naturalRef.current = { width: event.target.naturalWidth, height: event.target.naturalHeight }
    setDialogSize(computeDialogSize(naturalRef.current))
    sizeLockedRef.current = true
  }

  // 키보드 좌우 화살표로도 페이지 넘기기 + 창 크기가 바뀌면 팝업 크기도 다시 계산
  useEffect(() => {
    if (!open) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'ArrowLeft') goTo(index - 1)
      if (event.key === 'ArrowRight') goTo(index + 1)
    }
    const handleResize = () => {
      if (naturalRef.current) setDialogSize(computeDialogSize(naturalRef.current))
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleResize)
    }
  }, [open, index])

  // 확대 배율이 바뀌면 스크롤 위치를 가운데로 맞춤
  // (안 그러면 중앙 정렬 때문에 넘치는 영역이 한쪽(상단/좌측)으로 치우쳐서, 그쪽은 스크롤이 음수로 갈 수 없어 이동이 안 됨)
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2
  }, [zoomStep])

  // 확대했을 때 마우스로 클릭한 채 끌면 스크롤바 대신 바로 이미지를 움직여서 봄
  useEffect(() => {
    if (!isDragging) return undefined
    const handleMouseMove = (event) => {
      if (!dragStateRef.current || !scrollRef.current) return
      scrollRef.current.scrollLeft = dragStateRef.current.scrollLeft - (event.clientX - dragStateRef.current.startX)
      scrollRef.current.scrollTop = dragStateRef.current.scrollTop - (event.clientY - dragStateRef.current.startY)
    }
    const handleMouseUp = () => {
      dragStateRef.current = null
      setIsDragging(false)
    }
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging])

  if (!open) return null
  const zoom = ZOOM_STEPS[zoomStep]
  const fitByWidth = dialogSize?.fitMode === 'width'
  const canPan = zoom !== 1 // 확대했을 때만 드래그로 끌어서 볼 수 있음 (2026-12-17 피드백: 옆으로 스크롤바 굴리기 불편함)

  // 화면 맞춤(확대 안 한) 상태에서만 스와이프로 페이지 넘김. 확대 중엔 손가락으로 사진을 들여다봐야 하니 그대로 둠
  const handleTouchStart = (event) => {
    touchStartX.current = zoom === 1 ? event.touches[0].clientX : null
  }
  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return
    const deltaX = event.changedTouches[0].clientX - touchStartX.current
    if (deltaX > SWIPE_THRESHOLD) goTo(index - 1)
    else if (deltaX < -SWIPE_THRESHOLD) goTo(index + 1)
    touchStartX.current = null
  }

  // 확대했을 때 마우스로 클릭한 채 끌면 스크롤바 대신 바로 이미지를 움직여서 봄
  const handleMouseDown = (event) => {
    if (!canPan || !scrollRef.current) return
    event.preventDefault()
    dragStateRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: scrollRef.current.scrollLeft,
      scrollTop: scrollRef.current.scrollTop,
    }
    setIsDragging(true)
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      slotProps={{
        paper: {
          sx: {
            height: { xs: '100%', sm: dialogSize ? `${dialogSize.height}px` : '90vh' },
            width: { xs: '100%', sm: dialogSize ? `${dialogSize.width}px` : 480 },
            maxWidth: { xs: '100%', sm: '95vw' },
            m: { xs: 0, sm: 2 },
            bgcolor: '#2B2D31',
            outline: 'none',
          },
        },
      }}
    >
      {/* 상단 바: 제목 + 페이지 수 + 확대/축소 + 닫기 */}
      <Box sx={topBarSx}>
        <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, color: '#fff', wordBreak: 'keep-all' }}>
          카탈로그{images.length > 1 ? ` (${index + 1}/${images.length})` : ''}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
          <IconButton size="small" onClick={() => setZoomStep((z) => Math.max(0, z - 1))} disabled={zoomStep === 0} sx={barButtonSx}>
            <ZoomOutIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => setZoomStep((z) => Math.min(ZOOM_STEPS.length - 1, z + 1))}
            disabled={zoomStep === ZOOM_STEPS.length - 1}
            sx={barButtonSx}
          >
            <ZoomInIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={onClose} sx={barButtonSx} aria-label="닫기">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* 이미지 영역: 확대하면 안에서 스크롤, 좌우 화살표는 화면에 고정 */}
      <Box sx={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
        <Box
          ref={scrollRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleMouseDown}
          sx={{
            position: 'absolute',
            inset: 0,
            overflow: 'auto',
            // 확대/축소를 한계까지 했을 때 스크롤 가능 영역 끝에 닿으면 크롬이 기본으로 파란
            // 오버스크롤 테두리(글로우)를 보여주는데, 그게 거슬린다는 2026-12-23 피드백으로 꺼둠
            overscrollBehavior: 'contain',
            display: 'flex',
            // 확대 중엔 넘치는 이미지를 중앙 정렬하면 상단/좌측이 스크롤로 닿지 않는 영역이 되어버려서
            // flex-start로 두고, 대신 위 useEffect에서 스크롤 위치를 가운데로 맞춰줌. 화면 맞춤(zoom===1)
            // 상태는 페이지마다 실제 비율이 달라도 항상 가운데 정렬(2026-12-23: 창 크기를 고정하면서
            // 생긴 문제 — 아래 img 쪽 주석 참고)
            alignItems: canPan ? 'flex-start' : 'center',
            justifyContent: canPan ? 'flex-start' : 'center',
            cursor: canPan ? (isDragging ? 'grabbing' : 'grab') : 'default',
            // 사진만 보여주는 영역이라 선택할 텍스트가 없는데, 확대/축소 버튼을 빠르게 여러 번
            // 누르면 더블클릭으로 인식돼서 사진 전체가 파랗게 선택 표시되는 문제가 있어 계속 꺼둠
            // (2026-12-23 피드백: "확대/축소 한계치까지 누르면 파란창 뜬다") — 드래그 중일 때만
            // 막던 걸 항상 막도록 바꿈
            userSelect: 'none',
          }}
        >
          <Box
            component="img"
            src={images[index]}
            onLoad={handleImageLoad}
            alt={`${title ?? '상품'} 카탈로그 ${index + 1}페이지`}
            draggable={false}
            sx={
              // 화면 맞춤(zoom===1)일 땐 페이지마다 실제 가로세로 비율이 달라도(카탈로그가 여러 장
              // 이어붙인 사진을 나눈 경우 등) 항상 창 안에 전체가 다 보이게 함. 창 크기는 첫 페이지
              // 기준으로 고정돼 있어서(위 sizeLockedRef), 예전처럼 한쪽 꽉 채우기만 하면 비율이 다른
              // 페이지는 양옆이나 위아래가 창 밖으로 잘려나감 — 2026-12-23 피드백으로 발견
              zoom === 1
                ? { maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', display: 'block', flexShrink: 0 }
                : fitByWidth
                ? { width: `${zoom * 100}%`, height: 'auto', display: 'block', flexShrink: 0 }
                : { height: `${zoom * 100}%`, width: 'auto', display: 'block', flexShrink: 0 }
            }
          />
        </Box>

        {images.length > 1 && (
          <>
            <IconButton
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              sx={{
                position: 'absolute',
                left: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                bgcolor: 'rgba(0,0,0,0.5)',
                color: '#fff',
                outline: 'none',
                '&:focus': { outline: 'none' },
                '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
                '&.Mui-disabled': { opacity: 0.3, color: '#fff' },
              }}
            >
              <ChevronLeftIcon />
            </IconButton>
            <IconButton
              onClick={() => goTo(index + 1)}
              disabled={index === images.length - 1}
              sx={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                bgcolor: 'rgba(0,0,0,0.5)',
                color: '#fff',
                outline: 'none',
                '&:focus': { outline: 'none' },
                '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
                '&.Mui-disabled': { opacity: 0.3, color: '#fff' },
              }}
            >
              <ChevronRightIcon />
            </IconButton>
          </>
        )}
      </Box>
    </Dialog>
  )
}

export default CatalogViewer
