// Minimal development stub for gemini runtime to avoid module-not-found warnings in dev
// This file intentionally provides a noop `model` export so imports resolve during development.

export const model = {
  async generate(_input: any) {
    return { text: "[gemini runtime not available in dev]" }
  },
  async embed(_input: any) {
    return [0.0]
  },
}

export default model
