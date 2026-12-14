export const randomId = (): string => {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
};
export const findIndexById = (order: string[], id: string): number =>
  order.indexOf(id);
export const INITIAL_CODE = `import React from "react";
import ReactDOM from "react-dom/client";

function App() {
  // your code comes here
  return <div>Write your code here</div>;
}

ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
`;
