import { useState } from 'react'
import { Box } from '@mui/material'
import ImagePlaceholder from './ImagePlaceholder'

// 기존 쇼핑몰 분류 그림(150×100)은 위에 분류 이름, 아래에 번호 글자, 양옆에 1px 테두리 선이 있음
// → 제품이 있는 가운데 부분(가로 3px ~ 147px, 세로 22px ~ 78px)만 보이도록 잘라서 보여줌 (파일은 그대로, 화면에서만 자름)
const SOURCE_WIDTH = 150
const SIDE_CROP = 3 // 양옆 테두리 선을 잘라낼 폭
const BAND_TOP = 22
const BAND_HEIGHT = 56
const VISIBLE_WIDTH = SOURCE_WIDTH - SIDE_CROP * 2

// width: 보여줄 너비(px). 높이는 잘라낸 부분 비율에 맞춰 자동
const CategoryThumb = ({ src, width = 72, sx }) => {
  const [hasError, setHasError] = useState(false)
  const height = Math.round((width * BAND_HEIGHT) / VISIBLE_WIDTH)

  if (!src || hasError) {
    return <ImagePlaceholder label="" sx={{ width, height, flexShrink: 0, borderRadius: 0.75, '& svg': { fontSize: 16 }, ...sx }} />
  }

  return (
    <Box sx={{ width, height, flexShrink: 0, overflow: 'hidden', borderRadius: 0.75, bgcolor: '#fff', ...sx }}>
      <Box
        component="img"
        src={src}
        alt=""
        loading="lazy"
        onError={() => setHasError(true)}
        // 그림을 보이는 칸보다 조금 넓게 그리고(양옆 3px만큼), 왼쪽·위로 당겨서 테두리와 글자를 칸 밖으로 보냄
        // (margin의 %는 칸 너비 기준)
        sx={{
          display: 'block',
          width: `${(SOURCE_WIDTH / VISIBLE_WIDTH) * 100}%`,
          maxWidth: 'none',
          ml: `-${(SIDE_CROP / VISIBLE_WIDTH) * 100}%`,
          mt: `-${(BAND_TOP / VISIBLE_WIDTH) * 100}%`,
          mixBlendMode: 'multiply',
        }}
      />
    </Box>
  )
}

export default CategoryThumb
