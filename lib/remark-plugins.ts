type Node = {
  type: string;
  value?: string;
  children?: Node[];
  data?: Record<string, unknown>;
};

/** Images render as <figure>, which HTML forbids inside <p>. */
export function remarkFigures() {
  return (tree: Node) => {
    for (const node of tree.children ?? []) {
      if (node.type === "paragraph" && node.children?.some((child) => child.type === "image")) {
        node.data = { ...node.data, hName: "div" };
      }
    }
  };
}
