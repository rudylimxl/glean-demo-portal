export interface GleanRenderChatOptions {
  applicationId: string
  initialMessage?: string
}

export interface EmbeddedSearchApi {
  renderChat: (
    container: HTMLElement,
    options: GleanRenderChatOptions,
  ) => void
}

declare global {
  interface Window {
    EmbeddedSearch?: EmbeddedSearchApi
  }
}

export {}
