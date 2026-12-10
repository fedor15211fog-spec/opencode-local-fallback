declare module "@opencode/plugin" {
  export const Plugin: {
    define(config: {
      id: string
      setup: (ctx: any) => unknown
    }): unknown
  }
}
