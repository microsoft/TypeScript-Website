import { createTypeScriptSandbox } from "../src/index"
const mockAcquire = jest.fn()
jest.mock("../src/vendor/ata/index", () => ({ setupTypeAcquisition: () => mockAcquire }))
jest.mock("../src/compilerOptions", () => ({ getDefaultSandboxCompilerOptions: () => ({}) }))
jest.mock("../src/twoslashSupport", () => ({ extractTwoSlashCompilerOptions: () => () => ({}) }))
test("ignores a queued update when the editor has no model", () => {
  jest.useFakeTimers()
  const model = { getValue: jest.fn(() => "const x = 1") }
  let attachedModel: typeof model | null = model
  let onChange = () => {}
  const editor = {
    getModel: () => attachedModel,
    onDidChangeModelContent: (callback: () => void) => { onChange = callback },
  }
  const defaults = {
    getDiagnosticsOptions: () => ({}),
    setDiagnosticsOptions: jest.fn(),
    setCompilerOptions: jest.fn(),
  }
  const monaco = {
    Uri: { file: (path: string) => ({ path }) },
    languages: { typescript: { JsxEmit: { None: 0 }, typescriptDefaults: defaults } },
    editor: { createModel: () => model, defineTheme: jest.fn(), setTheme: jest.fn(), create: () => editor },
  }
  createTypeScriptSandbox(
    { elementToAppend: {} as HTMLElement, text: "", suppressAutomaticallyGettingDefaultText: true, suppressAutomaticallyGettingCompilerFlags: true, acquireTypes: true },
    monaco as any, {} as any
  )
  mockAcquire.mockClear()
  model.getValue.mockClear()
  onChange()
  jest.advanceTimersByTime(1000)
  expect(model.getValue).toHaveBeenCalledTimes(1)
  expect(mockAcquire).toHaveBeenCalledWith("const x = 1")
  onChange()
  attachedModel = null
  expect(() => jest.advanceTimersByTime(1000)).not.toThrow()
  expect(mockAcquire).toHaveBeenCalledTimes(1)
  jest.useRealTimers()
})
