/* Every outbound URL on the site lives here. All were checked (HTTP 200) during research. */
export const LINKS = {
  github: "https://github.com/rajwardhanspimple",
  repo: "https://github.com/rajwardhanspimple/WeightLab",
  demo: "https://rajwardhanspimple.github.io/WeightLab/WeightLab.html",
  release: "https://github.com/rajwardhanspimple/WeightLab/releases/tag/v0.3.0",
};

export const NAV = [
  ["01", "Work", "work"],
  ["02", "WeightLab", "weightlab"],
  ["03", "ScenePort", "sceneport"],
  ["04", "Principles", "principles"],
  ["05", "Capabilities", "capabilities"],
  ["06", "Contact", "contact"],
] as const;

export type FormatId = "SafeTensors" | "GGUF" | "ONNX" | "NumPy";

export const FORMATS: { id: FormatId; ext: string; use: string; detail: string }[] = [
  {
    id: "SafeTensors",
    ext: ".safetensors",
    use: "Storing tensors safely",
    detail:
      "A plain header describing names, shapes and types, followed by raw bytes. Loading it does not execute code, which makes it a common way to share model weights.",
  },
  {
    id: "GGUF",
    ext: ".gguf",
    use: "Local inference runtimes",
    detail:
      "A single binary file that carries tensors together with key-value metadata. It is widely used with llama.cpp-style runtimes, including quantised models.",
  },
  {
    id: "ONNX",
    ext: ".onnx",
    use: "Moving between frameworks",
    detail:
      "An open exchange format that describes a computation graph along with its weights, so a model can travel between training frameworks and inference engines.",
  },
  {
    id: "NumPy",
    ext: ".npy / .npz",
    use: "Analysis in Python",
    detail:
      "Array files for scripting, plotting and inspection. NumPy has no built-in BF16 type, so precision needs to be handled deliberately when working this way.",
  },
];

export const STEPS = [
  {
    key: "Edit",
    title: "Edit weights",
    body: "Pick a single weight and change its value. BF16 keeps only a few significant digits, so the number you type may round before it is stored.",
    note: "In the live app: choose Edit value, check the rounding, then Apply.",
  },
  {
    key: "Restore",
    title: "Restore originals",
    body: "An edit is never a one-way door. Restore original puts an edited value back to what the file held, one value at a time.",
    note: "Restoring one value leaves your other edits alone.",
  },
  {
    key: "Export",
    title: "Export",
    body: "Write your changes into a copy of the model data. The original file stays as it was.",
    note: "Keep the original. Work on copies.",
  },
  {
    key: "Check",
    title: "Check and verify",
    body: "Run a check on the exported copy before trusting it. This verifies the file. It cannot predict how a changed model will behave.",
    note: "Test any changed model separately.",
  },
  {
    key: "Save",
    title: "Save",
    body: "Save the checked copy. Reopen it and find the same weight to see that the change is really there.",
    note: "Closing the browser tab clears unsaved edits.",
  },
];
