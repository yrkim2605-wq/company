import { Box, Container, Link, Typography } from '@mui/material'
import HeadsetMicOutlinedIcon from '@mui/icons-material/HeadsetMicOutlined'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import { COMPANY_INFO, FOOTER_LINKS, NOTICES } from '../../constants/siteData'
import useNavAction from '../../hooks/useNavAction'
import SocialLinks from './SocialLinks'

// 레퍼런스(푸터_래퍼런스.png)는 분홍 배경이었는데, 우리 사이트는 그 자리에 헤더의 검정 메뉴 바(#111)와
// 같은 색을 쓰기로 함(2026-12-23 피드백) — 어두운 배경에 맞춰 글자·구분선 색을 전부 밝은 톤으로 바꿈
const LINE_COLOR = 'rgba(255,255,255,0.14)'
const TEXT_MUTED = 'rgba(255,255,255,0.62)'
const LOGO_HEIGHT = 40 // 칸 제목(BlockTitle) 높이: 3칸이 같은 줄에서 시작하도록 맞춤
const COLUMN_GAP = 40 // 2줄, 3줄이 같은 간격을 써서 세로 구분선과 칸 사이가 일치

// 라벨 + 값 한 줄
const InfoRow = ({ label, value }) => (
  <Box sx={{ display: 'flex', gap: 1, py: 0.25 }}>
    <Typography variant="body2" sx={{ width: 104, flexShrink: 0, fontWeight: 500, lineHeight: 1.7, color: 'inherit' }}>
      {label}
    </Typography>
    <Typography variant="body2" sx={{ color: TEXT_MUTED, lineHeight: 1.7, wordBreak: 'keep-all' }}>
      {value}
    </Typography>
  </Box>
)

// 칸 제목: 아래에 짧은 오렌지 선. 높이를 로고와 같게 해서 아래 본문이 같은 줄에서 시작
const BlockTitle = ({ children }) => (
  <Box sx={{ height: LOGO_HEIGHT, mb: 2 }}>
    <Typography sx={{ fontWeight: 700, fontSize: '1.125rem', lineHeight: 1.5, color: 'inherit' }}>{children}</Typography>
    <Box sx={{ width: 28, height: 3, bgcolor: 'primary.main', mt: 0.75 }} />
  </Box>
)

// 기존 덕명눈솔 사이트의 푸터 구조: 링크 / 전화·상담시간·SNS / 회사 정보·입금계좌·공지사항
const Footer = () => {
  const handleNavAction = useNavAction()

  return (
    <Box component="footer" sx={{ bgcolor: '#111', color: '#fff', pt: 4, pb: 5 }}>
      <Container maxWidth="lg">
        {/* 1줄: 링크 */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 1.5, md: 3 }, mb: 2.5 }}>
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.id}
              component="button"
              type="button"
              variant="body2"
              color="inherit"
              underline="hover"
              onClick={() => handleNavAction(link)}
              sx={{ fontWeight: 500 }}
            >
              {link.label}
            </Link>
          ))}
        </Box>

        {/* 2줄: 대표전화 | 상담시간 | SNS (칸마다 위아래 선) */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            columnGap: { md: `${COLUMN_GAP}px` },
            '& > *': { minHeight: 88, borderTop: `1px solid ${LINE_COLOR}`, borderBottom: `1px solid ${LINE_COLOR}` },
            // 모바일(세로 쌓임): 칸 사이 선이 겹치지 않게 아래 선은 마지막 칸에만
            '& > *:not(:last-child)': { borderBottom: { xs: 'none', md: `1px solid ${LINE_COLOR}` } },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <HeadsetMicOutlinedIcon sx={{ fontSize: 40, color: TEXT_MUTED }} />
            <Typography component="a" href="tel:16449879" sx={{ fontSize: '1.75rem', fontWeight: 700, lineHeight: 1, color: 'inherit' }}>
              {COMPANY_INFO.tel}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AccessTimeIcon sx={{ fontSize: 40, color: TEXT_MUTED }} />
            <Box>
              <Typography sx={{ fontWeight: 700, lineHeight: 1.6, color: 'inherit' }}>상담시간 {COMPANY_INFO.hours}</Typography>
              <Typography variant="body2" sx={{ color: TEXT_MUTED, lineHeight: 1.6 }}>
                휴무 {COMPANY_INFO.holiday}
              </Typography>
              <Typography variant="body2" sx={{ color: TEXT_MUTED, lineHeight: 1.6 }}>
                {COMPANY_INFO.delivery}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'flex-start', md: 'flex-end' }, py: { xs: 2, md: 0 } }}>
            <SocialLinks />
          </Box>
        </Box>

        {/* 3줄: 회사 정보 | 입금계좌 안내 | 공지사항 (2줄과 같은 3등분, 세로 구분선은 칸 사이 간격의 가운데) */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            columnGap: { md: `${COLUMN_GAP}px` },
            pt: 3,
            '& > *': { position: 'relative', py: { xs: 2, md: 0 } },
            '& > *:not(:first-of-type)::before': {
              content: '""',
              display: { xs: 'none', md: 'block' },
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: `-${COLUMN_GAP / 2}px`,
              width: '1px',
              bgcolor: LINE_COLOR,
            },
          }}
        >
          <Box>
            {/* 로고 이미지를 빼고 나니 회사명 글자가 오른쪽 두 칸 제목(입금계좌 안내·공지사항)보다 아래에서
                시작해 줄이 안 맞는다는 지적(2026-12-23) — 같은 BlockTitle을 써서 높이·줄을 맞춤 */}
            <BlockTitle>{COMPANY_INFO.name}</BlockTitle>
            <InfoRow label="대표" value={COMPANY_INFO.ceo} />
            <InfoRow label="사업자등록번호" value={COMPANY_INFO.businessNumber} />
            <InfoRow label="통신판매업" value={COMPANY_INFO.salesNumber} />
            <InfoRow label="주소" value={COMPANY_INFO.address} />
            <InfoRow label="E-mail" value={COMPANY_INFO.email} />
            <InfoRow label="T / F" value={`${COMPANY_INFO.tel}  |  ${COMPANY_INFO.fax}`} />
          </Box>

          <Box>
            <BlockTitle>입금계좌 안내</BlockTitle>
            <Typography sx={{ fontWeight: 700, lineHeight: 1.7, mb: 0.5, wordBreak: 'keep-all', color: 'inherit' }}>
              {COMPANY_INFO.bank}
            </Typography>
            <Typography variant="body2" sx={{ color: TEXT_MUTED, lineHeight: 1.7, py: 0.25 }}>
              예금주 {COMPANY_INFO.accountHolder}
            </Typography>
          </Box>

          <Box id="notices" sx={{ scrollMarginTop: 80 }}>
            <BlockTitle>공지사항</BlockTitle>
            {NOTICES.map((notice) => (
              <Box key={notice.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.25 }}>
                <Typography variant="body2" sx={{ lineHeight: 1.7, wordBreak: 'keep-all', color: 'inherit' }}>
                  ■ {notice.title}
                </Typography>
                <Typography variant="caption" sx={{ color: TEXT_MUTED, whiteSpace: 'nowrap', lineHeight: 2.4 }}>
                  {notice.date}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Typography variant="caption" sx={{ display: 'block', mt: 4, color: TEXT_MUTED }}>
          리디자인 포트폴리오 작업물입니다. 상품 이미지는 플레이스홀더로 대체되었습니다.
        </Typography>
      </Container>
    </Box>
  )
}

export default Footer
