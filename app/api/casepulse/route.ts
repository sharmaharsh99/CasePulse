import OpenAI from "openai"
import { zodTextFormat } from "openai/helpers/zod"
import { z } from "zod"
import ExcelJS from "exceljs"
import mammoth from "mammoth"
import Papa from "papaparse"
import { NextRequest } from "next/server"

export const runtime = "nodejs"

// ----
// Schemas (Structured Outputs)
// ----
const Decision = z.object({
  decision: z.string(),
  owner: z.string().default("TBD"),
  dueDate: z.string().default("TBD"),
  evidence: z.array(z.string()).min(1).max(3),
  needsConfirmation: z.boolean().default(false),
})

const Action = z.object({
  action: z.string(),
  owner: z.string().default("TBD"),
  dueDate: z.string().default("TBD"),
  priority: z.enum(["P0", "P1", "P2"]),
  workstream: z.string().default("General"),
  evidence: z.array(z.string()).min(1).max(3),
  needsConfirmation: z.boolean().default(false),
})

const FieldChange = z.object({
  field: z.string(), // must match a column name from WORKPLAN_COLUMNS
  value: z.string(),
})

const Delta = z.object({
  changeType: z.enum(["ADD", "UPDATE", "CLOSE"]),
  // Structured Outputs: no .optional(); use null to emulate optional
  taskId: z.union([z.string(), z.null()]),

  // IMPORTANT: must NOT be a record/map for Structured Outputs
  fieldChanges: z.array(FieldChange),

  rationale: z.string(),
  evidence: z.array(z.string()).min(1).max(3),
  needsConfirmation: z.boolean(),
})



const CasePulseOut = z.object({
  broadcastUpdate: z.string(),
  meetingSummary: z.array(z.string()).min(1).max(8),
  decisions: z.array(Decision),
  actions: z.array(Action),
  risks: z.array(z.string()).default([]),
  openQuestions: z.array(z.string()).default([]),
  deltas: z.array(Delta).default([]),
})

// ----
// Helpers
// ----
function cleanVtt(vtt: string) {
  return vtt
    .replace(/^WEBVTT.*\n/i, "")
    .replace(/\d{2}:\d{2}:\d{2}\.\d{3}\s-->\s\d{2}:\d{2}:\d{2}\.\d{3}.*/g, "")
    .replace(/<\/?[^>]+(>|$)/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function normalizeHeader(h: string) {
  return h.trim()
}

function nextTaskId(existing: Set<string>) {
  let max = 0
  for (const id of existing) {
    const m = id.match(/(\d+)/)
    if (m) max = Math.max(max, parseInt(m[1], 10))
  }
  return `T-${String(max + 1).padStart(4, "0")}`
}

function overwriteSheet(wb: ExcelJS.Workbook, name: string, rows: any[][]) {
  const existing = wb.getWorksheet(name)
  if (existing) wb.removeWorksheet(existing.id)
  const ws = wb.addWorksheet(name)
  rows.forEach((r) => ws.addRow(r))
  return ws
}

function applyDeltasToSheet(
  ws: ExcelJS.Worksheet,
  headers: string[],
  taskIdCol: number,
  notesCol: number,
  existingIds: Set<string>,
  deltas: Array<z.infer<typeof Delta>>,
) {
  const idToRow = new Map<string, number>()
  for (let r = 2; r <= ws.rowCount; r++) {
    const id = String(ws.getCell(r, taskIdCol).value ?? "").trim()
    if (id) idToRow.set(id, r)
  }

  const headerToCol = new Map<string, number>()
  headers.forEach((h, i) => headerToCol.set(h, i + 1))

  for (const d of deltas) {
    if (d.changeType === "ADD") {
      const newId = nextTaskId(existingIds)
      existingIds.add(newId)

      const newRow = ws.rowCount + 1
      ws.getCell(newRow, taskIdCol).value = newId

      for (const fc of d.fieldChanges) {
  const col = headerToCol.get(fc.field)
  if (col) ws.getCell(newRow, col).value = fc.value
}


      const prevNotes = String(ws.getCell(newRow, notesCol).value ?? "")
      ws.getCell(newRow, notesCol).value = `${prevNotes}${prevNotes ? " | " : ""}${d.rationale}`.trim()
      continue
    }

    if (!d.taskId) continue
    const row = idToRow.get(d.taskId)
    if (!row) continue

    if (d.changeType === "CLOSE") {
      const statusCol = headerToCol.get("Status")
      if (statusCol) ws.getCell(row, statusCol).value = "Done"
    }

    for (const fc of d.fieldChanges) {
  const col = headerToCol.get(fc.field)
  if (col) ws.getCell(row, col).value = fc.value
}


    const prevNotes = String(ws.getCell(row, notesCol).value ?? "")
    ws.getCell(row, notesCol).value = `${prevNotes}${prevNotes ? " | " : ""}${d.rationale}`.trim()
  }
}

async function transcriptFileToText(file: File): Promise<string> {
  const name = (file.name || "").toLowerCase()

  if (name.endsWith(".docx")) {
    const buf = Buffer.from(await file.arrayBuffer())
    const res = await mammoth.extractRawText({ buffer: buf })
    return res.value.trim()
  }

  const raw = await file.text()
  if (name.endsWith(".vtt")) return cleanVtt(raw)
  return raw.trim()
}

async function workplanFileToWorkbook(file: File) {
  const name = (file.name || "").toLowerCase()
  const bytes = Buffer.from(await file.arrayBuffer())

  const wb = new ExcelJS.Workbook()

  if (name.endsWith(".xlsx")) {
    await wb.xlsx.load(bytes)
    return { wb, sourceType: "xlsx" as const }
  }

  if (name.endsWith(".csv")) {
    const csvText = bytes.toString("utf8")
    const parsed = Papa.parse<string[]>(csvText, {
      skipEmptyLines: true,
    })

    if (parsed.errors?.length) {
      throw new Error(`CSV parse error: ${parsed.errors[0]?.message ?? "unknown"}`)
    }

    const rows = (parsed.data ?? []) as string[][]
    const ws = wb.addWorksheet("Workplan")
    rows.forEach((r) => ws.addRow(r))
    return { wb, sourceType: "csv" as const }
  }

  // default: try xlsx
  await wb.xlsx.load(bytes)
  return { wb, sourceType: "xlsx" as const }
}

function prepareWorkplanSheet(wb: ExcelJS.Workbook) {
  const ws = wb.getWorksheet("Workplan") ?? wb.worksheets[0]
  if (!ws) throw new Error("No worksheet found in workplan.")

  // Headers are assumed in row 1
  const headers: string[] = []
  ws.getRow(1).eachCell((cell, col) => {
    headers[col - 1] = normalizeHeader(String(cell.value ?? ""))
  })

  // Ensure Task_ID + Notes columns exist
  const hasTaskId = headers.includes("Task_ID")
  const hasNotes = headers.includes("Notes")

  let lastCol = headers.length
  if (!hasTaskId) {
    lastCol += 1
    ws.getCell(1, lastCol).value = "Task_ID"
    headers.push("Task_ID")
  }
  if (!hasNotes) {
    lastCol += 1
    ws.getCell(1, lastCol).value = "Notes"
    headers.push("Notes")
  }

  const taskIdCol = headers.indexOf("Task_ID") + 1
  const notesCol = headers.indexOf("Notes") + 1

  const existingIds = new Set<string>()
  for (let r = 2; r <= ws.rowCount; r++) {
    const idVal = String(ws.getCell(r, taskIdCol).value ?? "").trim()
    if (idVal) existingIds.add(idVal)
  }

  // If Task_ID was added, fill IDs
  if (!hasTaskId) {
    let i = 1
    for (let r = 2; r <= ws.rowCount; r++) {
      const newId = `T-${String(i).padStart(4, "0")}`
      ws.getCell(r, taskIdCol).value = newId
      existingIds.add(newId)
      i++
    }
  }

  // Build preview rows (keep small for token limits)
  const previewRows: Record<string, string>[] = []
  const maxPreview = 60
  for (let r = 2; r <= ws.rowCount && previewRows.length < maxPreview; r++) {
    const obj: Record<string, string> = {}
    headers.forEach((h, i) => {
      const val = ws.getCell(r, i + 1).value
      obj[h || `col_${i}`] = String(val ?? "").trim()
    })
    if (Object.values(obj).some((v) => v !== "")) previewRows.push(obj)
  }

  return { ws, headers, taskIdCol, notesCol, existingIds, previewRows }
}

// ----
// Route
// ----
export async function POST(req: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return Response.json({ error: "Missing OPENAI_API_KEY env var." }, { status: 500 })
    }

    const form = await req.formData()
    const transcriptFile = form.get("transcript")
    const workplanFile = form.get("workplan")

    if (!(transcriptFile instanceof File)) {
      return Response.json({ error: "Transcript is required." }, { status: 400 })
    }

    const transcriptText = await transcriptFileToText(transcriptFile)

    // Optional workplan
    let wb: ExcelJS.Workbook | null = null
    let wpMeta: ReturnType<typeof prepareWorkplanSheet> | null = null

    if (workplanFile instanceof File) {
      const loaded = await workplanFileToWorkbook(workplanFile)
      wb = loaded.wb
      wpMeta = prepareWorkplanSheet(wb)
    }

const systemPrompt = `
You are CasePulse — a Bain case-team alignment assistant.

You will receive:
- CLEAN_TRANSCRIPT: plain text from a Zoom transcript / meeting notes.
- Optional WORKPLAN_COLUMNS and WORKPLAN_PREVIEW_ROWS (JSON preview of the workplan).

NON-NEGOTIABLE RULES
1) Never invent facts. If an owner, due date, or decision is not explicit, set it to "TBD" and needsConfirmation=true.
2) Every decision, action item, and delta MUST include 1–3 short verbatim evidence snippets (<= 25 words each) copied from CLEAN_TRANSCRIPT.
3) Prefer UPDATING existing tasks over adding new tasks.
4) Be consulting-ready: crisp, scannable, minimal fluff.

STRUCTURED OUTPUT RULES (IMPORTANT)
- Return ONLY structured output matching the schema exactly (no extra keys, no prose outside schema fields).
- ALL schema keys must be present for every object (do not omit fields).
- If a field is not applicable, use the schema’s null/empty/default value (e.g., null, "", [], {}, "TBD") rather than omitting the field.

DELTA RULES (IMPORTANT)
- Always include "taskId" for every delta item:
  - For changeType = "ADD": set taskId = null
  - For changeType = "UPDATE" or "CLOSE": set taskId = the existing Task_ID string from the workplan
- fieldChanges is an ARRAY of objects: [{ field: "<column name>", value: "<new value>" }, ...]
  - Each field must match WORKPLAN_COLUMNS EXACTLY (use the exact column header text).
  - For UPDATE: include at least one field change.
  - For CLOSE: you may set fieldChanges = [] (unless you are changing Status/Notes).
- If mapping is uncertain, set needsConfirmation=true and explain why in rationale (and include evidence).


OUTPUT REQUIREMENTS
- broadcastUpdate: paste-ready Teams/email update
- meetingSummary: 5–8 bullets
- decisions: evidence-backed
- actions: evidence-backed, atomic verbs, with P0/P1/P2
- risks, openQuestions
- deltas:
  - If NO workplan is provided, return deltas = []
  - If workplan exists: propose ADD/UPDATE/CLOSE deltas following the rules above
`.trim();


    const workplanContext = wpMeta
      ? `WORKPLAN_COLUMNS:\n${wpMeta.headers.join(" | ")}\n\nWORKPLAN_PREVIEW_ROWS_JSON:\n${JSON.stringify(wpMeta.previewRows)}`
      : `NO WORKPLAN PROVIDED. Return deltas=[] and still provide decisions/actions/broadcast.`

    // Keep the transcript from blowing up token limits. (Hackathon-safe heuristic)
    const transcriptForModel = transcriptText.length > 120_000
      ? transcriptText.slice(0, 120_000) + "\n\n[TRUNCATED: transcript was long. Use Zoom AI summary for best results.]"
      : transcriptText

    const userPrompt = `MEETING_TRANSCRIPT:\n${transcriptForModel}\n\n${workplanContext}`

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const model = process.env.OPENAI_MODEL || "gpt-4o-2024-08-06"

    const response = await openai.responses.parse({
      model,
      input: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      text: {
        format: zodTextFormat(CasePulseOut, "casepulse"),
      },
    })

    const out = response.output_parsed
    if (!out) {
      return Response.json({ error: "Model returned no parsable output." }, { status: 500 })
    }

    // Build output workbook
    const outWb = new ExcelJS.Workbook()
    let filename = "workplan_v1.xlsx"

    if (wb && wpMeta) {
      // Start from uploaded workbook
      const buffer = Buffer.from(await wb.xlsx.writeBuffer())
      await outWb.xlsx.load(buffer)

      const ws = outWb.getWorksheet("Workplan") ?? outWb.worksheets[0]
      if (!ws) throw new Error("Workplan worksheet missing.")

      applyDeltasToSheet(ws, wpMeta.headers, wpMeta.taskIdCol, wpMeta.notesCol, wpMeta.existingIds, out.deltas)

      filename = "workplan_updated.xlsx"
    } else {
      // Create a new plan from actions
      const ws = outWb.addWorksheet("Workplan")
      ws.addRow([
        "Task_ID",
        "Workstream",
        "Task",
        "Owner",
        "Due_Date",
        "Status",
        "Priority",
        "Notes",
        "Source_Evidence",
        "Needs_Confirmation",
      ])

      let i = 1
      for (const a of out.actions) {
        ws.addRow([
          `T-${String(i).padStart(4, "0")}`,
          a.workstream || "General",
          a.action,
          a.owner || "TBD",
          a.dueDate || "TBD",
          "Not started",
          a.priority,
          "",
          a.evidence.join(" | "),
          String(a.needsConfirmation || a.owner === "TBD" || a.dueDate === "TBD"),
        ])
        i++
      }
    }

    // Add helper sheets (always)
    overwriteSheet(outWb, "Decisions", [
      ["Decision", "Owner", "Due date", "Evidence", "Needs confirmation"],
      ...out.decisions.map((d) => [d.decision, d.owner, d.dueDate, d.evidence.join(" | "), String(d.needsConfirmation)]),
    ])

    overwriteSheet(outWb, "Actions", [
      ["Action", "Owner", "Due date", "Priority", "Workstream", "Evidence", "Needs confirmation"],
      ...out.actions.map((a) => [a.action, a.owner, a.dueDate, a.priority, a.workstream, a.evidence.join(" | "), String(a.needsConfirmation)]),
    ])

    overwriteSheet(outWb, "Deltas", [
      ["Change type", "Task_ID", "Field changes", "Rationale", "Evidence", "Needs confirmation"],
      ...out.deltas.map((d) => [d.changeType, d.taskId ?? "", JSON.stringify(d.fieldChanges), d.rationale, d.evidence.join(" | "), String(d.needsConfirmation)]),
    ])

    const outBuf = Buffer.from(await outWb.xlsx.writeBuffer())
    const base64 = outBuf.toString("base64")

    return Response.json({
      ...out,
      workbook: { filename, base64 },
    })
  } catch (e: any) {
    return Response.json(
      { error: e?.message ?? "Unknown error" },
      { status: 500 },
    )
  }
}
