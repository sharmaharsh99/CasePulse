import React from "react"
import Link from "next/link"
import {
  FileText,
  FileSpreadsheet,
  Upload,
  Sparkles,
  Download,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  MessageSquareText,
  ListChecks,
  GitCompareArrows,
  Megaphone,
  FileDown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export default function CasePulseLanding() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50">
        <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-foreground flex items-center justify-center">
              <Sparkles className="size-4 text-background" />
            </div>
            <span className="font-semibold text-lg tracking-tight">CasePulse</span>
          </div>
          <Badge variant="outline" className="text-muted-foreground">
            Internal Tool
          </Badge>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="py-24 md:py-32">
          <div className="mx-auto max-w-3xl px-6 text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-balance leading-[1.1]">
              From Zoom call to structured update in seconds
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
              Upload your transcript and workplan. Get decisions, actions, and workplan deltas—all backed by evidence.
            </p>
            <div className="mt-10">
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                
                  
                <Link href="/run">
                  <Button size="lg" className="h-12 px-8 text-base font-medium">
                    Try CasePulse
                    <ArrowRight className="ml-2 size-4" />
                  </Button>
                </Link>
                
                <a href="https://chatgpt.com/g/g-697fba9dc2dc81919ee7d52d34be34e0-casepulse" target="_blank" rel="noreferrer">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 px-8 text-base font-medium bg-transparent"
                  >
                    Open CasePulse GPT
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 border-t border-border/50">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-center mb-16">
              How it works
            </h2>
            <div className="grid md:grid-cols-3 gap-8 md:gap-12">
              {/* Step 1 */}
              <div className="text-center">
                <div className="inline-flex items-center justify-center size-14 rounded-full bg-secondary mb-6">
                  <Upload className="size-6 text-foreground" />
                </div>
                <div className="text-sm font-medium text-muted-foreground mb-2">Step 1</div>
                <h3 className="text-lg font-semibold mb-2">Upload your files</h3>
                <p className="text-muted-foreground text-sm">
                  Drop in your Zoom transcript and current workplan spreadsheet
                </p>
              </div>
              {/* Step 2 */}
              <div className="text-center">
                <div className="inline-flex items-center justify-center size-14 rounded-full bg-secondary mb-6">
                  <Sparkles className="size-6 text-foreground" />
                </div>
                <div className="text-sm font-medium text-muted-foreground mb-2">Step 2</div>
                <h3 className="text-lg font-semibold mb-2">AI processes content</h3>
                <p className="text-muted-foreground text-sm">
                  CasePulse extracts decisions, actions, and changes with evidence
                </p>
              </div>
              {/* Step 3 */}
              <div className="text-center">
                <div className="inline-flex items-center justify-center size-14 rounded-full bg-secondary mb-6">
                  <Download className="size-6 text-foreground" />
                </div>
                <div className="text-sm font-medium text-muted-foreground mb-2">Step 3</div>
                <h3 className="text-lg font-semibold mb-2">Get structured outputs</h3>
                <p className="text-muted-foreground text-sm">
                  Download your broadcast update and updated workplan Excel
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Inputs Supported */}
        <section className="py-20 bg-secondary/30 border-t border-border/50">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-center mb-4">
              Inputs supported
            </h2>
            <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto">
              CasePulse works with your existing file formats
            </p>
            <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              {/* Transcripts */}
              <div className="bg-background rounded-lg border border-border p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="size-10 rounded-lg bg-secondary flex items-center justify-center">
                    <FileText className="size-5 text-foreground" />
                  </div>
                  <h3 className="font-semibold">Zoom Transcripts</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">.vtt</Badge>
                  <Badge variant="secondary">.txt</Badge>
                  <Badge variant="secondary">.docx</Badge>
                </div>
              </div>
              {/* Workplans */}
              <div className="bg-background rounded-lg border border-border p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="size-10 rounded-lg bg-secondary flex items-center justify-center">
                    <FileSpreadsheet className="size-5 text-foreground" />
                  </div>
                  <h3 className="font-semibold">Workplans</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">.xlsx</Badge>
                  <Badge variant="secondary">.csv</Badge>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Outputs */}
        <section className="py-20 border-t border-border/50">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-center mb-4">
              Outputs
            </h2>
            <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto">
              Everything you need to keep stakeholders aligned
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
              <OutputCard
                icon={<Megaphone className="size-5" />}
                title="Broadcast Update"
                description="Ready-to-send stakeholder summary"
              />
              <OutputCard
                icon={<MessageSquareText className="size-5" />}
                title="Decisions w/ Evidence"
                description="Key decisions with transcript citations"
              />
              <OutputCard
                icon={<ListChecks className="size-5" />}
                title="Actions"
                description="Extracted action items and owners"
              />
              <OutputCard
                icon={<GitCompareArrows className="size-5" />}
                title="Workplan Deltas"
                description="Changes mapped to existing tasks"
              />
              <OutputCard
                icon={<FileDown className="size-5" />}
                title="Updated Excel"
                description="Download your modified workplan"
              />
            </div>
          </div>
        </section>

        {/* Trust & Safety */}
        <section className="py-20 bg-secondary/30 border-t border-border/50">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-center mb-4">
              Trust & Safety
            </h2>
            <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto">
              Built with accuracy and transparency in mind
            </p>
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="bg-background rounded-lg border border-border p-6">
                <div className="size-10 rounded-lg bg-secondary flex items-center justify-center mb-4">
                  <CheckCircle2 className="size-5 text-foreground" />
                </div>
                <h3 className="font-semibold mb-2">Evidence-backed</h3>
                <p className="text-sm text-muted-foreground">
                  Every decision and action links back to specific transcript excerpts
                </p>
              </div>
              <div className="bg-background rounded-lg border border-border p-6">
                <div className="size-10 rounded-lg bg-secondary flex items-center justify-center mb-4">
                  <AlertTriangle className="size-5 text-foreground" />
                </div>
                <h3 className="font-semibold mb-2">Needs-confirmation flags</h3>
                <p className="text-sm text-muted-foreground">
                  Uncertain items are clearly flagged for human review before sharing
                </p>
              </div>
              <div className="bg-background rounded-lg border border-border p-6">
                <div className="size-10 rounded-lg bg-secondary flex items-center justify-center mb-4">
                  <ShieldCheck className="size-5 text-foreground" />
                </div>
                <h3 className="font-semibold mb-2">No invented data</h3>
                <p className="text-sm text-muted-foreground">
                  CasePulse never fabricates owners, dates, or details not in source files
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Demo Section */}
        <section className="py-20 border-t border-border/50">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-center mb-4">
              Try with sample files
            </h2>
            <p className="text-muted-foreground text-center mb-10 max-w-xl mx-auto">
              Download these examples to test CasePulse yourself
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="/sample_transcript.vtt" download>
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto bg-transparent"
                >
                  <FileText className="mr-2 size-4" />
                  Sample Transcript.vtt
                </Button>
              </a>
              <a href="/sample_workplan.xlsx" download>
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto bg-transparent"
                >
                  <FileSpreadsheet className="mr-2 size-4" />
                  Sample Workplan.xlsx
                </Button>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="mx-auto max-w-5xl px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="size-6 rounded bg-foreground flex items-center justify-center">
                <Sparkles className="size-3 text-background" />
              </div>
              <span className="font-medium text-sm">CasePulse</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Internal use only · Questions? Reach out to Harsh Sharma ;)
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

function OutputCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="bg-secondary/50 rounded-lg p-5 border border-border/50">
      <div className="size-9 rounded-lg bg-background border border-border flex items-center justify-center mb-3 text-foreground">
        {icon}
      </div>
      <h3 className="font-semibold text-sm mb-1">{title}</h3>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  )
}
