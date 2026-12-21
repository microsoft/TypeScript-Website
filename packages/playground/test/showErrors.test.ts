import { showErrors } from "../src/sidebar/showErrors"
test("shows compiler option diagnostics and clears them after settings change", async () => {
  const diag = { category: 1, code: 5108, messageText: "Option target=ES3 has been removed." }
  const ds = {
    clearDeltaDecorators: jest.fn(),
    clear: jest.fn(),
    subtitle: jest.fn(),
    listDiags: jest.fn(),
    showEmptyScreen: jest.fn(),
  }
  const dispose = jest.fn()
  const model = { uri: { toString: () => "file:///index.ts" }, onDidChangeDecorations: () => ({ dispose }) }
  const worker = { getCompilerOptionsDiagnostics: jest.fn().mockResolvedValue([diag]) }
  const sandbox = {
    getModel: () => model,
    getWorkerProcess: async () => worker,
    monaco: { editor: { getModelMarkers: () => [] } },
  }
  ;(globalThis as any).window = { playground: { getCurrentPlugin: () => ({ id: "errors" }) } }
  const plugin: any = showErrors(((key: string) => key) as any, { createDesignSystem: () => ds } as any)
  plugin.didMount(sandbox, {})
  await new Promise(resolve => setImmediate(resolve))
  expect(worker.getCompilerOptionsDiagnostics).toHaveBeenCalledWith("file:///index.ts")
  expect(ds.listDiags).toHaveBeenCalledWith(model, [diag])
  worker.getCompilerOptionsDiagnostics.mockResolvedValue([])
  plugin.modelChangedDebounce(sandbox, model, {})
  await new Promise(resolve => setImmediate(resolve))
  expect(ds.showEmptyScreen).toHaveBeenCalledWith("No errors")
  plugin.didUnmount()
  expect(dispose).toHaveBeenCalled()
  delete (globalThis as any).window
})
