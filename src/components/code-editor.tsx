import MonacoEditor, { type OnMount } from "@monaco-editor/react";
import * as prettierBabel from "prettier/plugins/babel.js";
import * as estreeBabel from "prettier/plugins/estree";
import prettier from "prettier";
import { useRef } from "react";
interface CodeEditorProps {
  intialValue: string;
  onChange: (value: string) => void;
}
const CodeEditor: React.FC<CodeEditorProps> = ({ intialValue, onChange }) => {
  const editerRef = useRef<any>("");
  const onEditorDidMount: OnMount = (editor) => {
    editerRef.current = editor;
    editor.onDidChangeModelContent(() => {
      onChange(editor.getValue());
    });

    editor.getModel()?.updateOptions({ tabSize: 2 });
  };
  const onFormatHandler = async () => {
    const unformatedText = editerRef.current.getModel()?.getValue();
    try {
      const formated = await prettier.format(unformatedText, {
        parser: "babel",
        semi: true,

        plugins: [prettierBabel, estreeBabel],
        singleQuote: true,
      });
      editerRef.current.setValue(formated);
    } catch (err) {
      console.log(err);
    }
  };
  return (
    <div>
      <button onClick={onFormatHandler}>Format</button>
      <MonacoEditor
        value={intialValue}
        height="500px"
        language="javascript"
        theme="vs-dark"
        onMount={onEditorDidMount}
        options={{
          wordWrap: "on",
          minimap: { enabled: false },
          fontSize: 16,
          showUnused: false,
          folding: false,
          lineNumbersMinChars: 3,
          scrollBeyondLastLine: false,
          automaticLayout: true,
        }}
      />
    </div>
  );
};
export default CodeEditor;
