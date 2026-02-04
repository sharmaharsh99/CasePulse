"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ArrowLeft, Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Decision = {
  decision: string
  owner: string
  dueDate: string
  evidence: string[]
  needsConfirmation: boolean
}

type ActionItem = {
  action: string
  owner: string
  dueDate: string
  priority: "P0" | "P1" | "P2"
  workstream: string
  evidence: string[]
  needsConfirmation: boolean
}

type Delta = {
  changeType: "ADD" | "UPDATE" | "CLOSE"
  taskId?: string
  fieldChanges: Record<string, string>
  rationale: string
  evidence: string[]
  needsConfirmation: boolean
}

type ApiResponse = {
  broadcastUpdate: string
  meetingSummary: string[]
  decisions: Decision[]
  actions: ActionItem[]
  risks: string[]
  openQuestions: string[]
  deltas: Delta[]
  workbook?: { filename: string; base64: string }
  error?: string
}

function downloadBase64Xlsx(base64: string, filename: string) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function RunCasePulsePage() {
  const [transcript, setTranscript] = useState<File | null>(null)
  const [workplan, setWorkplan] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ApiResponse | null>(null)

  const canRun = useMemo(() => !!transcript && !loading, [transcript, loading])

  async function onRun() {
    if (!transcript) return

    setLoading(true)
    setResult(null)

    const fd = new FormData()
    fd.append("transcript", transcript)
    if (workplan) fd.append("workplan", workplan)

    try {
      const res = await fetch("/api/casepulse", { method: "POST", body: fd })
      const json = (await res.json()) as ApiResponse
      setResult(json)
    } catch (e: any) {
      setResult({
        error: e?.message ?? "Request failed",
        broadcastUpdate: "",
        meetingSummary: [],
        decisions: [],
        actions: [],
        risks: [],
        openQuestions: [],
        deltas: [],
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50">
        <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" />
            Back
          </Link>
          <div className="text-sm font-semibold">*Uploading inputs (API mode) requires funded OpenAI API key*</div>
          <div className="text-sm text-muted-foreground">*This is a POC, currently WIP :)</div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid lg:grid-cols-2 gap-6 items-start">
          <Card>
            <CardHeader>
              <CardTitle>Upload inputs</CardTitle>
              <CardDescription>
                Transcript is required. Workplan is optional — if you skip it, CasePulse will generate a Workplan v1 Excel.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="transcript">Zoom transcript / notes (required)</Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="transcript"
                    type="file"
                    accept=".txt,.vtt,.docx"
                    onChange={(e) => setTranscript(e.target.files?.[0] ?? null)}
                  />
                  <FileText className="size-5 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">Supported: .vtt, .txt, .docx (or paste notes as a .txt file)</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="workplan">Workplan (optional)</Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="workplan"
                    type="file"
                    accept=".xlsx,.csv"
                    onChange={(e) => setWorkplan(e.target.files?.[0] ?? null)}
                  />
                  <FileSpreadsheet className="size-5 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">Supported: .xlsx, .csv</p>
              </div>

              <Button className="w-full" disabled={!canRun} onClick={onRun}>
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" />
                    Running…
                  </span>
                ) : (
                  "Generate outputs"
                )}
              </Button>

              {result?.error && (
                <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm">
                  <div className="font-semibold">Error</div>
                  <div className="text-muted-foreground mt-1">
                    {result.error}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    Common fixes: set OPENAI_API_KEY in .env.local (local) and in Vercel env vars (deployment), then redeploy.
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Outputs</CardTitle>
              <CardDescription>
                Evidence-backed decisions/actions + optional updated Excel workplan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!result || result.error ? (
                <div className="text-sm text-muted-foreground">
                  Run CasePulse to see results here.
                </div>
              ) : (
                <div className="space-y-4">
                  <Tabs defaultValue="broadcast">
                    <TabsList>
                      <TabsTrigger value="broadcast">Broadcast</TabsTrigger>
                      <TabsTrigger value="decisions">Decisions</TabsTrigger>
                      <TabsTrigger value="actions">Actions</TabsTrigger>
                      <TabsTrigger value="deltas">Deltas</TabsTrigger>
                    </TabsList>

                    <TabsContent value="broadcast" className="mt-3">
                      <div className="rounded-md border p-3 text-sm whitespace-pre-wrap">
                        {result.broadcastUpdate}
                      </div>
                      {result.workbook && (
                        <Button
                          variant="secondary"
                          className="mt-4 w-full"
                          onClick={() => downloadBase64Xlsx(result.workbook!.base64, result.workbook!.filename)}
                        >
                          <Download className="mr-2 size-4" />
                          Download {result.workbook.filename}
                        </Button>
                      )}
                    </TabsContent>

                    <TabsContent value="decisions" className="mt-3">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Decision</TableHead>
                            <TableHead>Owner</TableHead>
                            <TableHead>Due</TableHead>
                            <TableHead>Evidence</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {result.decisions.map((d, idx) => (
                            <TableRow key={idx}>
                              <TableCell className="whitespace-normal max-w-[340px]">
                                <div className="font-medium">{d.decision}</div>
                                {d.needsConfirmation && (
                                  <div className="text-xs text-muted-foreground">Needs confirmation</div>
                                )}
                              </TableCell>
                              <TableCell>{d.owner}</TableCell>
                              <TableCell>{d.dueDate}</TableCell>
                              <TableCell className="whitespace-normal max-w-[360px] text-muted-foreground">
                                {d.evidence.join(" | ")}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TabsContent>

                    <TabsContent value="actions" className="mt-3">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Action</TableHead>
                            <TableHead>Owner</TableHead>
                            <TableHead>Due</TableHead>
                            <TableHead>Priority</TableHead>
                            <TableHead>Workstream</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {result.actions.map((a, idx) => (
                            <TableRow key={idx}>
                              <TableCell className="whitespace-normal max-w-[340px]">
                                <div className="font-medium">{a.action}</div>
                                {a.needsConfirmation && (
                                  <div className="text-xs text-muted-foreground">Needs confirmation</div>
                                )}
                                <div className="text-xs text-muted-foreground mt-1">
                                  Evidence: {a.evidence.join(" | ")}
                                </div>
                              </TableCell>
                              <TableCell>{a.owner}</TableCell>
                              <TableCell>{a.dueDate}</TableCell>
                              <TableCell>{a.priority}</TableCell>
                              <TableCell>{a.workstream}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TabsContent>

                    <TabsContent value="deltas" className="mt-3">
                      {result.deltas.length === 0 ? (
                        <div className="text-sm text-muted-foreground">
                          No deltas (either no workplan was provided, or no changes were detected).
                        </div>
                      ) : (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Type</TableHead>
                              <TableHead>Task_ID</TableHead>
                              <TableHead>Field changes</TableHead>
                              <TableHead>Rationale</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {result.deltas.map((d, idx) => (
                              <TableRow key={idx}>
                                <TableCell>{d.changeType}</TableCell>
                                <TableCell>{d.taskId ?? ""}</TableCell>
                                <TableCell className="whitespace-normal max-w-[340px] text-muted-foreground">
                                  {JSON.stringify(d.fieldChanges)}
                                </TableCell>
                                <TableCell className="whitespace-normal max-w-[360px]">
                                  <div>{d.rationale}</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    Evidence: {d.evidence.join(" | ")}
                                  </div>
                                  {d.needsConfirmation && (
                                    <div className="text-xs text-muted-foreground">Needs confirmation</div>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      )}
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 text-xs text-muted-foreground">
          Tip: For Vercel deployments, keep uploads small to avoid serverless payload limits. For large transcripts, use a shorter Zoom AI summary.
        </div>
      </main>
    </div>
  )
}
