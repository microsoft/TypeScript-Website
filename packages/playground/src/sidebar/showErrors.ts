import type { IDisposable } from "monaco-editor"
import type { Sandbox } from "@typescript/sandbox"
import { PlaygroundPlugin, PluginFactory, Playground } from ".."
import { localize } from "../localizeWithFallback"

export const showErrors: PluginFactory = (i, utils) => {
  let sandbox: Sandbox
  let ds: ReturnType<typeof utils.createDesignSystem>
  let prevKey = ""
  let updateID = 0
  let changeDecoratorsDispose: IDisposable | undefined

  const updateUI = async () => {
    if (!sandbox) return
    const id = ++updateID
    const model = sandbox.getModel()
    const worker = await sandbox.getWorkerProcess()
    const compilerDiagnostics = await worker.getCompilerOptionsDiagnostics(model.uri.toString())
    if (id !== updateID) return

    // @ts-ignore
    const playground: Playground = window.playground
    if (!playground || playground.getCurrentPlugin().id !== "errors") return

    const markers = sandbox.monaco.editor.getModelMarkers({ resource: model.uri })
    const key = JSON.stringify([
      markers.map(m => [m.severity, m.startLineNumber, m.startColumn, m.endLineNumber, m.endColumn, m.message]),
      compilerDiagnostics.map(d => [d.category, d.code, d.messageText]),
    ])
    if (key === prevKey) return
    prevKey = key

    ds.clearDeltaDecorators(true)
    if (!markers.length && !compilerDiagnostics.length) {
      ds.showEmptyScreen(localize("play_sidebar_errors_no_errors", "No errors"))
      return
    }
    ds.clear()
    ds.subtitle("Errors in code")
    ds.listDiags(model, [...compilerDiagnostics, ...markersToTSDiags(model, markers)])
  }

  const plugin: PlaygroundPlugin = {
    id: "errors",
    displayName: i("play_sidebar_errors"),
    didMount: (_sandbox, _container) => {
      sandbox = _sandbox
      ds = utils.createDesignSystem(_container)
      changeDecoratorsDispose = sandbox.getModel().onDidChangeDecorations(updateUI)
      prevKey = ""
      updateUI()
    },
    modelChangedDebounce: updateUI,
    didUnmount: () => {
      updateID++
      if (changeDecoratorsDispose) changeDecoratorsDispose.dispose()
      if (ds) ds.clearDeltaDecorators(true)
    },
  }
  return plugin
}
const markersToTSDiags = (
  model: import("monaco-editor").editor.IModel,
  markers: import("monaco-editor").editor.IMarker[]
): import("typescript").DiagnosticRelatedInformation[] => {
  return markers
    .map(m => {
      const start = model.getOffsetAt({ column: m.startColumn, lineNumber: m.startLineNumber })
      return {
        code: -1,
        category: markerToDiagSeverity(m.severity),
        file: undefined,
        start,
        length: model.getCharacterCountInRange(m),
        messageText: m.message,
      }
    })
    .sort((lhs, rhs) => lhs.category - rhs.category)
}

/*
export enum MarkerSeverity {
    Hint = 1,
    Info = 2,
    Warning = 4,
    Error = 8
}

to 

export enum DiagnosticCategory {
    Warning = 0,
    Error = 1,
    Suggestion = 2,
    Message = 3
}
  */
const markerToDiagSeverity = (markerSev: number) => {
  switch (markerSev) {
    case 1:
      return 2
    case 2:
      return 3
    case 4:
      return 0
    case 8:
      return 1
    default:
      return 3
  }
}
