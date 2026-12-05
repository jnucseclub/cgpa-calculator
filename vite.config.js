import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// base './' lets the built site be hosted from any sub-path.
export default defineConfig({ base: './', plugins: [tailwindcss()] });
