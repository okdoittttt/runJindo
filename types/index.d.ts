export type TokenTotal = number

declare module 'claude-code' {
  interface PluginState {
    runjindo: { tokens: TokenTotal; isWorking: boolean }
  }
}
