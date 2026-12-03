import { useState } from 'react'
import { Box, ButtonBase, Checkbox, Collapse, Typography, useMediaQuery } from '@mui/material'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import { BRANDS } from '../../constants/siteData'

const HEADER_BG = '#2B2D31'
const SECTION_BG = '#F1F2F4'

// 제조사 로고 (여러 개면 나란히). 로고가 없으면 이름 글자로 표시
export const BrandLabel = ({ option, height = 14 }) => {
  const logoIds = [option.logo].flat().filter(Boolean)
  const logos = logoIds.map((id) => BRANDS.find((brand) => brand.id === id)).filter(Boolean)

  if (logos.length === 0) {
    return (
      <Box component="span" sx={{ fontSize: '0.8125rem', fontWeight: 700 }}>
        {option.label}
      </Box>
    )
  }

  return (
    <Box component="span" role="img" aria-label={option.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      {logos.map((brand) => (
        <Box key={brand.id} component="img" src={brand.logoImage} alt="" sx={{ display: 'block', height, maxWidth: 72, objectFit: 'contain' }} />
      ))}
    </Box>
  )
}

// 필터 묶음 1개 (제목을 누르면 접고 펼침)
// 모바일에서는 필터가 길어서 상품이 한참 아래로 밀리므로 처음엔 접어 둠
const FilterSection = ({ filter, selected, counts, onToggle }) => {
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('md'), { noSsr: true })
  const [isOpen, setIsOpen] = useState(!isMobile)
  const listId = `filter-${filter.key}`

  return (
    <Box>
      <ButtonBase
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls={listId}
        sx={{ width: '100%', justifyContent: 'space-between', px: 2, py: 1.5, bgcolor: SECTION_BG }}
      >
        <Typography sx={{ fontSize: '0.9375rem', fontWeight: 700 }}>{filter.label}</Typography>
        <KeyboardArrowUpIcon sx={{ transition: 'transform .2s', transform: isOpen ? 'none' : 'rotate(180deg)' }} />
      </ButtonBase>
      <Collapse in={isOpen}>
        <Box component="ul" id={listId} sx={{ m: 0, px: 2, py: 1.25, listStyle: 'none' }}>
          {filter.options.map((option) => {
            const isChecked = selected.includes(option.value)
            return (
              <li key={option.value}>
                <Box
                  component="label"
                  sx={{ display: 'flex', alignItems: 'center', minHeight: 34, cursor: 'pointer', '&:hover .option-label': { color: 'primary.main' } }}
                >
                  <Checkbox
                    size="small"
                    checked={isChecked}
                    onChange={() => onToggle(filter.key, option.value)}
                    slotProps={{ input: { 'aria-label': option.label } }}
                    sx={{ p: 0.5, mr: 1, ml: -0.5 }}
                  />
                  <Box className="option-label" sx={{ flex: 1, minWidth: 0, fontSize: '0.8125rem', fontWeight: isChecked ? 700 : 500 }}>
                    {filter.key === 'brand' ? <BrandLabel option={option} /> : option.label}
                  </Box>
                  <Box component="span" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                    ({counts[option.value] ?? 0})
                  </Box>
                </Box>
              </li>
            )
          })}
        </Box>
      </Collapse>
    </Box>
  )
}

// 왼쪽 '제품검색' 필터 영역
// selected: { brand: ['mitutoyo'], range: [] ... } / counts: { brand: { mitutoyo: 24 }, ... }
const FilterSidebar = ({ filters, selected, counts, onToggle, onReset }) => (
  <Box component="aside" aria-label="제품검색 필터" sx={{ border: '1px solid #D1D5DB', borderRadius: 2, overflow: 'hidden', bgcolor: '#fff' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1.25, bgcolor: HEADER_BG, color: '#fff' }}>
      <Typography component="h2" sx={{ fontSize: '1rem', fontWeight: 700 }}>
        제품검색
      </Typography>
      <ButtonBase
        onClick={onReset}
        sx={{ gap: 0.25, px: 1, py: 0.25, borderRadius: 1, bgcolor: '#fff', color: '#222', fontSize: '0.75rem', fontWeight: 700 }}
      >
        초기화 <RestartAltIcon sx={{ fontSize: 15 }} />
      </ButtonBase>
    </Box>
    {filters.map((filter) => (
      <FilterSection
        key={filter.key}
        filter={filter}
        selected={selected[filter.key] ?? []}
        counts={counts[filter.key] ?? {}}
        onToggle={onToggle}
      />
    ))}
  </Box>
)

export default FilterSidebar
