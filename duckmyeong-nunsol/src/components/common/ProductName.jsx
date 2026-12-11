import { Box } from '@mui/material'
import { splitNameSubtitle } from '../../utils/productName'

// 상품명에 "이름 = 부가설명" 패턴이 섞여 있으면 "=" 기호를 그대로 보여주는 대신
// 부가설명을 옅게(불투명도↓, 보통 굵기) 따로 표시함 (상품명 자체·리스트 정렬 등에는 영향 없음)
const ProductName = ({ name }) => {
  const { title, subtitle } = splitNameSubtitle(name)
  if (!subtitle) return name
  return (
    <>
      {title}
      <Box component="span" sx={{ opacity: 0.65, fontWeight: 400 }}>
        {' '}
        {subtitle}
      </Box>
    </>
  )
}

export default ProductName
