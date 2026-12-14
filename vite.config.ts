import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages 하위 경로(/privacy-audit/)에서도 동작하도록 상대 경로로 빌드
  base: './',
});
