import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages 주소(https://yrkim2605-wq.github.io/company/)처럼 하위 경로에서도
  // 이미지·스크립트를 찾을 수 있도록 상대 경로로 빌드 (화면 이동은 해시 라우터라 문제없음)
  base: './',
})
