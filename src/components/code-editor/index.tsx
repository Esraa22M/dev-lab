import MonacoEditor, {
  type BeforeMount,
  type Monaco,
  type OnMount,
} from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import { useEffect, useRef } from "react";
import { createHighlighter } from "shiki";
import { shikiToMonaco } from "@shikijs/monaco";
import { formatCode } from "./format-code";
import createTheme from "./theme";
import { editorOptions } from "./editor-options";
import { configureManco } from "./configure-manco";
import { type BuildError } from "../../code-bundler";
import { useCanEdit } from "../../hooks/use-can-edit";

interface CodeEditorProps {
  intialValue: string;
  onChange: (value: string) => void;
  errors: BuildError[];
  path: string;
  language: string;
}

let shikiReady: Promise<void> | null = null;
const setupShiki = (monaco: Monaco) => {
  if (!shikiReady) {
    shikiReady = createHighlighter({
      themes: [createTheme()],
      langs: [
        "javascript",
        "jsx",
        "tsx",
        "typescript",
        "css",
        "markdown",
        "html",
      ],
    }).then((highlighter) => {
      shikiToMonaco(highlighter, monaco);
    });
  }
  return shikiReady;
};

const CodeEditor: React.FC<CodeEditorProps> = ({
  intialValue,
  onChange,
  errors,
  path,
  language,
}) => {
  const canEdit = useCanEdit();
  const editerRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);

  const onFormatHandler = async () => {
    const editor = editerRef.current;
    const model = editor?.getModel();
    if (!editor || !model) return;
    try {
      const formatted = await formatCode(model.getValue());
      editor.pushUndoStop();
      editor.executeEdits("format", [
        { range: model.getFullModelRange(), text: formatted },
      ]);
      editor.pushUndoStop();
    } catch (err) {
      console.log(err);
    }
  };

  const onEditorDidMount: OnMount = (editor, monaco: Monaco) => {
    configureManco(monaco);
    editerRef.current = editor;
    monacoRef.current = monaco;
    editor.addAction({
      id: "format-code",
      label: "Format Code",
      contextMenuGroupId: "1_modification",
      contextMenuOrder: 1.5,
      run: () => {
        onFormatHandler();
      },
    });
    editor.getModel()?.updateOptions({ tabSize: 2 });
    setupShiki(monaco).then(() => monaco.editor.setTheme("rose-chocolate"));
  };

  useEffect(() => {
    const monaco = monacoRef.current;
    const model = editerRef.current?.getModel();
    if (!monaco || !model) return;

    monaco.editor.setModelMarkers(
      model,
      "esbuild",
      errors.map((e) => ({
        severity: monaco.MarkerSeverity.Error,
        message: e.text,
        startLineNumber: e.line,
        startColumn: e.column + 1,
        endLineNumber: e.line,
        endColumn: e.column + 1 + e.length,
      })),
    );
  }, [errors]);

  const handleBeforeMount: BeforeMount = (monaco: Monaco) => {
    monaco.languages.register({ id: "tsx" });
    setupShiki(monaco);
  };

  return (
    <div className="relative h-full">
      <MonacoEditor
        value={intialValue}
        height="100%"
        path={path}
        theme="rose-chocolate"
        language={language}
        onMount={onEditorDidMount}
        options={{
          ...editorOptions,
          readOnly: !canEdit,
          domReadOnly: !canEdit,
        }}
        onChange={(value) => canEdit && onChange(value ?? "")}
        beforeMount={handleBeforeMount}
      />
    </div>
  );
};

export default CodeEditor;
