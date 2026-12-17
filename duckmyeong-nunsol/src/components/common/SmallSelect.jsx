import { Box } from '@mui/material'

const LINE = '1px solid #D1D5DB'

// 분류 경로(HOME > 1차 > 2차 > 3차) 칸들을 전부 이 폭으로 고정 (2026-12-17 피드백: 글자 길이에
// 따라 칸 크기가 다 달라서 통일해 달라고 함). 2차 분류 이름 중 제일 긴 것도 말줄임(…)으로만 잘림
export const PATH_SELECT_WIDTH = 160

// 작은 선택창 (브라우저 기본 select: 모바일에서도 쓰기 편함)
// 분류 경로(HOME > 1차 > 2차 > 3차)에서 공통으로 씀 — 상품 상세 페이지도 분류 목록 페이지와
// 같은 네모 칸 모양이어야 해서 (2026-12-17 피드백) 공통 컴포넌트로 뺌
// width: 주면 그 값으로 고정폭(글자 길이와 상관없이 항상 같은 크기) — 분류 경로 칸들을 전부 같은
// 크기로 맞춰 달라는 피드백(2026-12-17)에 씀. 안 주면 기존처럼 글자 길이에 맞춰 자동으로 늘어남
// (정렬·표시개수처럼 각자 다른 크기가 자연스러운 곳에 씀)
const SmallSelect = ({ label, value, options, onChange, minWidth = 110, width }) => (
  <Box
    component="select"
    aria-label={label}
    title={options.find((option) => option.value === value)?.label}
    value={value}
    onChange={onChange}
    sx={{
      ...(width ? { width, flexShrink: 0 } : { minWidth, maxWidth: 240 }),
      height: 28,
      px: 1,
      border: LINE,
      borderRadius: 1,
      bgcolor: '#fff',
      font: 'inherit',
      fontSize: '0.75rem',
      fontWeight: 500,
      cursor: 'pointer',
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      textOverflow: 'ellipsis',
      '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
    }}
  >
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </Box>
)

export default SmallSelect
