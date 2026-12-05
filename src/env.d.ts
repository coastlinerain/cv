/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PLAUSIBLE_DOMAIN?: string;
  readonly PLAUSIBLE_API_HOST?: string;
}

declare module '*.glsl?raw' {
  const src: string;
  export default src;
}

declare module '*.glsl' {
  const src: string;
  export default src;
}
