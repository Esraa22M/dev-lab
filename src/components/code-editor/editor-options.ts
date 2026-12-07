import type { editor } from "monaco-editor";
export const editorOptions: editor.IStandaloneEditorConstructionOptions = {
  wordWrap: "on",
  minimap: { enabled: false },
  fontSize: 16,
  showUnused: false,
  folding: false,
  lineNumbersMinChars: 3,
  scrollBeyondLastLine: false,
  automaticLayout: true,
  bracketPairColorization: {
    enabled: true,
    independentColorPoolPerBracketType: true,
  },

  // Bracket Pair Guides
  guides: {
    bracketPairs: true,
    bracketPairsHorizontal: true,
    highlightActiveBracketPair: true,
    indentation: true,
  },
};
