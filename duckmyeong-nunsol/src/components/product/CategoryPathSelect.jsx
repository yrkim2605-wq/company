import { Box, TextField } from '@mui/material'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { CATEGORIES } from '../../constants/siteData'

// 상세 페이지 상단의 분류 경로 (대분류 > 중분류 > 소분류)
// 대분류는 다른 분류로 바꿀 수 있고, 중·소분류는 현재 상품의 분류만 보여줌
// 모바일에서도 쓰기 편하도록 브라우저 기본 선택창(native select)을 사용
const PathSelect = ({ label, value, options, onChange, isCurrent }) => (
  <TextField
    select
    size="small"
    fullWidth
    value={value}
    onChange={onChange}
    slotProps={{ select: { native: true }, htmlInput: { 'aria-label': label } }}
    sx={{
      '& .MuiOutlinedInput-root': {
        bgcolor: isCurrent ? '#FFF4ED' : '#fff',
        fontSize: '0.8125rem',
        fontWeight: isCurrent ? 700 : 500,
      },
      '& .MuiOutlinedInput-notchedOutline': { borderColor: isCurrent ? 'primary.light' : 'divider' },
    }}
  >
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </TextField>
)

const CategoryPathSelect = ({ categoryId, paths, onSelectCategory }) => {
  const categoryOptions = CATEGORIES.map((category) => ({ value: category.id, label: category.name }))
  const [middle, last] = paths

  return (
    <Box
      component="nav"
      aria-label="상품 분류 경로"
      sx={{
        display: 'grid',
        // 가운데(중분류)는 이름이 길어서 글자 길이보다 좁아지지 않게 함 (max-content)
        // 한 줄에 3칸이 다 안 들어가는 태블릿 이하에서는 세로로 쌓음
        gridTemplateColumns: { xs: '1fr', md: '1fr auto minmax(max-content, 1.3fr) auto 1fr' },
        alignItems: 'center',
        gap: { xs: 1, md: 1.5 },
      }}
    >
      <PathSelect
        label="대분류"
        value={categoryId}
        options={categoryOptions}
        onChange={(event) => onSelectCategory(event.target.value)}
      />
      <ChevronRightIcon aria-hidden sx={{ display: { xs: 'none', md: 'block' } }} />
      <PathSelect label="중분류" value={middle} options={[{ value: middle, label: middle }]} />
      <ChevronRightIcon aria-hidden sx={{ display: { xs: 'none', md: 'block' } }} />
      <PathSelect label="소분류" value={last} options={[{ value: last, label: last }]} isCurrent />
    </Box>
  )
}

export default CategoryPathSelect
