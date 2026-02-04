// Minimal type shim for the `mammoth` package (docx -> text)
// This keeps TypeScript happy in strict mode.

declare module "mammoth" {
  export function extractRawText(options: { buffer: Buffer }): Promise<{ value: string }>
}
