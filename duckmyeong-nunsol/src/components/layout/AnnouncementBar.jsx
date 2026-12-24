import { useEffect, useState } from 'react'
import { Box, IconButton } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'

// 순서대로 한 번에 하나씩 보여줄 이벤트 문구 — 2026-12-24 피드백: 헤더 위 띠로, 돌아가며 보여주고 X로 닫히게
const ANNOUNCEMENTS = ['첫 구매 회원 5% 할인', '10만원 이상 구매 시 줄자 증정']

const DISMISS_KEY = 'announcementDismissed'
const ROTATE_MS = 4000

const AnnouncementBar = () => {
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem(DISMISS_KEY) === 'true')
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (dismissed) return undefined
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length)
    }, ROTATE_MS)
    return () => clearInterval(timer)
  }, [dismissed])

  const handleClose = () => {
    sessionStorage.setItem(DISMISS_KEY, 'true')
    setDismissed(true)
  }

  if (dismissed) return null

  return (
    <Box
      sx={{
        bgcolor: '#000',
        color: '#fff',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 36,
        px: 5,
      }}
    >
      <Box
        key={index}
        sx={{
          fontSize: { xs: '0.75rem', sm: '0.8125rem' },
          fontWeight: 600,
          textAlign: 'center',
          // 문구가 바뀔 때마다 살짝 페이드인
          animation: 'announcement-fade .4s ease',
          '@keyframes announcement-fade': {
            from: { opacity: 0 },
            to: { opacity: 1 },
          },
        }}
      >
        {ANNOUNCEMENTS[index]}
      </Box>
      <IconButton
        aria-label="이벤트 안내 닫기"
        onClick={handleClose}
        size="small"
        sx={{ position: 'absolute', right: 4, color: 'inherit' }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </Box>
  )
}

export default AnnouncementBar
