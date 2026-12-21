// فحص المتغيّرات غير المعرّفة بس (no-undef). ده اللي بيمسك أخطاء زي «isAdmin is not defined».
const browser = {
  window: 'readonly', document: 'readonly', navigator: 'readonly', localStorage: 'readonly',
  sessionStorage: 'readonly', location: 'readonly', history: 'readonly', fetch: 'readonly',
  console: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly', setInterval: 'readonly',
  clearInterval: 'readonly', requestAnimationFrame: 'readonly', cancelAnimationFrame: 'readonly',
  Blob: 'readonly', URL: 'readonly', FormData: 'readonly', FileReader: 'readonly', Image: 'readonly',
  Notification: 'readonly', indexedDB: 'readonly', caches: 'readonly', alert: 'readonly',
  confirm: 'readonly', prompt: 'readonly', HTMLElement: 'readonly', CustomEvent: 'readonly',
  Event: 'readonly', AbortController: 'readonly', TextEncoder: 'readonly', TextDecoder: 'readonly',
  crypto: 'readonly', performance: 'readonly', matchMedia: 'readonly', getComputedStyle: 'readonly',
  btoa: 'readonly', atob: 'readonly', Intl: 'readonly', URLSearchParams: 'readonly',
  MutationObserver: 'readonly', IntersectionObserver: 'readonly', ResizeObserver: 'readonly',
  structuredClone: 'readonly', queueMicrotask: 'readonly', self: 'readonly', globalThis: 'readonly',
  addEventListener: 'readonly', Response: 'readonly', Request: 'readonly', Headers: 'readonly'
};
const node = { process: 'readonly', require: 'readonly', module: 'readonly', exports: 'readonly',
  __dirname: 'readonly', __filename: 'readonly', Buffer: 'readonly', console: 'readonly' };
export default [
  { ignores: ['dist/**', 'img/**', 'node_modules/**', '**/*.test.mjs', '*.apk'] },
  { files: ['**/*.js', '**/*.mjs'], languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: browser },
    rules: { 'no-undef': 'error', 'no-unused-vars': 'off' } },
  { files: ['tools/**/*.mjs', '*.build.mjs', '*.test.mjs'], languageOptions: { globals: node } }
];
