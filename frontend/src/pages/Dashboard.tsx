import { useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from '../contexts/AuthContext'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'
import HistoryModal from '../components/HistoryModal'
import SettingsModal, { type ThemeOption } from '../components/SettingsModal'
import CodeEditor from '../components/CodeEditor'
import AnalysisPanel from '../components/AnalysisPanel'
import WaveformViewer, { type NormalizedWaveformData } from '../components/WaveformViewer'
import TemplateSelector from '../components/TemplateSelector'
import CircuitDiagram from '../components/CircuitDiagram'
import { analyzeCode, debugCode, optimizeCode, simulateCode } from '../utils/api'
import {
  FileCode,
  SlidersHorizontal,
  Stethoscope,
  PlayCircle,
  AlertCircle,
  Copy,
  Save,
  FolderOpen,
  Activity,
  Lightbulb,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import ProjectManagerModal, { type Project, type ProjectFile } from '../components/ProjectManagerModal'
import AIChatBar, { type WaveformPayload } from '../components/AIChatBar'

const DEFAULT_SIDEBAR_WIDTH = 280
const COLLAPSED_SIDEBAR_WIDTH = 64
const MIN_SIDEBAR_WIDTH = 240
const MAX_SIDEBAR_WIDTH = 420
const APP_VERSION = 'v1.0.0'

type MentorshipModalProps = {
  isOpen: boolean
  onClose: () => void
}

type OutputTabConfig = {
  id: 'analysis' | 'waveform' | 'insights'
  label: string
  icon: LucideIcon
  helper: string
  tone: 'default' | 'success' | 'alert'
}

const MentorshipModal = ({ isOpen, onClose }: MentorshipModalProps) => {
  if (!isOpen) return null

  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm px-4"
      onClick={handleOverlayClick}
    >
      <div className="relative max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl p-6 space-y-6 text-gray-100">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          aria-label="Close mentorship roadmap"
        >
          ×
        </button>

        <div>
          <h2 className="text-2xl font-bold text-white mb-2">VLSI Mentorship Roadmap</h2>
          <p className="text-primary-300 font-semibold">
            A guided journey from fundamentals to becoming an industry-ready silicon design engineer.
          </p>
        </div>

        <section className="space-y-3">
          <h3 className="text-xl font-semibold text-white">Stage 0 · Orientation (1–2 weeks)</h3>
          <p className="text-sm text-slate-300">
            Establish the learning environment, align expectations, and capture baseline skills.
          </p>
          <ul className="space-y-2 text-sm text-slate-200 list-disc list-inside">
            <li><span className="font-semibold text-white">Setup:</span> Install simulation (Icarus Verilog/Verilator), waveform viewers (GTKWave), and version control (Git).</li>
            <li><span className="font-semibold text-white">Primer:</span> Refresh discrete math, Boolean algebra, and number systems.</li>
            <li><span className="font-semibold text-white">Deliverable:</span> Personal learning goals, timeline, and initial Git repo.</li>
            <li><span className="font-semibold text-white">Resources:</span> Nand2Tetris coursera week 1–2, "Digital Design" by M. Mano chapters 1–2.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h3 className="text-xl font-semibold text-white">Stage 1 · Fundamentals (4–6 weeks)</h3>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-4 space-y-2">
              <h4 className="font-semibold text-white">Concept Mastery</h4>
              <ul className="text-sm text-slate-200 space-y-1 list-disc list-inside">
                <li>Boolean algebra, Karnaugh maps, hazard analysis.</li>
                <li>Combinational building blocks: adders, multiplexers, decoders.</li>
                <li>Sequential logic: latches, flip-flops, counters, registers.</li>
                <li>Timing fundamentals: setup/hold, propagation, metastability.</li>
              </ul>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-4 space-y-2">
              <h4 className="font-semibold text-white">Practice & Resources</h4>
              <ul className="text-sm text-slate-200 space-y-1 list-disc list-inside">
                <li>Design a multi-bit ALU in Verilog, synthesize to FPGA.</li>
                <li>Use simulation + waveform inspection to verify truth tables.</li>
                <li>Read: "CMOS VLSI Design" (Weste & Harris) chapters 1–3.</li>
                <li>MIT OpenCourseWare 6.004 lectures 1–6.</li>
              </ul>
            </div>
          </div>
          <p className="text-xs text-slate-400">Milestone: Publish a GitHub portfolio with well-documented combinational and sequential designs plus accompanying testbenches.</p>
        </section>

        <section className="space-y-3">
          <h3 className="text-xl font-semibold text-white">Stage 2 · RTL Architecture & Verification (6–8 weeks)</h3>
          <ul className="space-y-2 text-sm text-slate-200 list-disc list-inside">
            <li><span className="font-semibold text-white">Advanced RTL:</span> Parameterization, pipelines, bus protocols (AXI/AHB), finite state machines for control logic.</li>
            <li><span className="font-semibold text-white">Verification Basics:</span> Directed vs random testing, self-checking testbenches, code coverage.</li>
            <li><span className="font-semibold text-white">HDL Best Practices:</span> Non-blocking vs blocking assignments, reset strategies, clock-domain crossing (CDC) essentials.</li>
            <li><span className="font-semibold text-white">Deliverables:</span> Build a pipelined datapath (e.g., simple RISC core) and accompany it with a scoreboard-based SystemVerilog/UVM-lite environment.</li>
            <li><span className="font-semibold text-white">Resources:</span> "Digital Design and Computer Architecture" (Harris & Harris), DvCon verification papers, ChipVerify tutorials.</li>
          </ul>
          <p className="text-xs text-slate-400">Milestone: Pass linting, synthesize to FPGA prototype, and document verification metrics (coverage ≥ 80%).</p>
        </section>

        <section className="space-y-3">
          <h3 className="text-xl font-semibold text-white">Stage 3 · Physical Design & Timing Closure (6–8 weeks)</h3>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-4 space-y-2">
              <h4 className="font-semibold text-white">Key Competencies</h4>
              <ul className="text-sm text-slate-200 space-y-1 list-disc list-inside">
                <li>Standard cell libraries, Liberty timing models, floorplanning basics.</li>
                <li>Static timing analysis (STA), clock tree synthesis, on-chip variation.</li>
                <li>Power estimation, IR drop, electromigration, signal integrity.</li>
                <li>DFT fundamentals: scan chains, ATPG overview, BIST concepts.</li>
              </ul>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-4 space-y-2">
              <h4 className="font-semibold text-white">Hands-on Path</h4>
              <ul className="text-sm text-slate-200 space-y-1 list-disc list-inside">
                <li>Use open-source flows (OpenROAD/OpenLane) to implement a block from RTL to GDS.</li>
                <li>Perform STA with OpenSTA, analyze critical paths, fix violations.</li>
                <li>Experiment with power analysis using PrimeTime PX or OpenROAD power reports.</li>
                <li>Document design sign-off checklist (timing, power, DRC/LVS summaries).</li>
              </ul>
            </div>
          </div>
          <p className="text-xs text-slate-400">Milestone: Tape-out style report covering floorplan snapshots, timing closure strategy, and power numbers.</p>
        </section>

        <section className="space-y-3">
          <h3 className="text-xl font-semibold text-white">Stage 4 · Specialization & Professional Readiness (ongoing)</h3>
          <ul className="space-y-2 text-sm text-slate-200 list-disc list-inside">
            <li><span className="font-semibold text-white">Choose Tracks:</span> Analog/Mixed-Signal, Physical Verification, Low-Power SoC, High-Speed Interfaces, Design Verification, or EDA tooling.</li>
            <li><span className="font-semibold text-white">Capstone Projects:</span> e.g., PCIe PHY modeling, AI accelerator microarchitecture, or RISC-V SoC with custom peripherals.</li>
            <li><span className="font-semibold text-white">Industry Exposure:</span> Join open-source silicon communities (OpenTitan, RISC-V International), contribute to GitHub issues, and prepare conference submissions.</li>
            <li><span className="font-semibold text-white">Career Materials:</span> Curate project portfolio, practice technical interviews, review case studies on tape-out failures/success stories.</li>
            <li><span className="font-semibold text-white">Continuous Learning:</span> Follow IEEE Solid-State Circuits Magazine, VLSI Symposium proceedings, and advanced courses (VLSI Physical Design @ IIT Bombay, Coursera Specializations).</li>
          </ul>
          <p className="text-xs text-slate-400">Milestone: Present a conference-style poster or technical blog summarizing the capstone project and lessons learned.</p>
        </section>

        <section className="space-y-3">
          <h3 className="text-xl font-semibold text-white">Support System</h3>
          <ul className="space-y-2 text-sm text-slate-200 list-disc list-inside">
            <li><span className="font-semibold text-white">Mentor Cadence:</span> Weekly check-ins, monthly design reviews, quarterly mock interviews.</li>
            <li><span className="font-semibold text-white">Community:</span> Slack/Discord study groups, VLSI forums, local IEEE student chapters.</li>
            <li><span className="font-semibold text-white">Tooling Upgrades:</span> Explore industry tools (Synopsys, Cadence) through university programs or cloud labs.</li>
            <li><span className="font-semibold text-white">AI Assistant Tips:</span> Ask for project breakdowns, code reviews, resume bullet improvements, and interview question drills.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="text-xl font-semibold text-white">Immediate Next Actions</h3>
          <ul className="space-y-2 text-sm text-slate-200 list-disc list-inside">
            <li>Pick your current stage and add its tasks to the project manager.</li>
            <li>Schedule a weekly reflection log to capture progress and blockers.</li>
            <li>Share your roadmap with a mentor/peer for accountability.</li>
            <li>Use the AI assistant to generate practice problems or explain any unfamiliar concept from this plan.</li>
          </ul>
        </section>
      </div>
    </div>
  )
}

const normalizeSignals = (
  signals: WaveformPayload['signals'] | NormalizedWaveformData['signals']
): NormalizedWaveformData['signals'] => {
  if (!Array.isArray(signals)) {
    return []
  }
  return signals.map((signal, index) => {
    const record = signal as Record<string, unknown>
    const name = typeof record.name === 'string' && record.name.trim().length > 0
      ? record.name
      : `signal_${index}`
    const direction = typeof record.direction === 'string' ? record.direction : undefined
    return { name, direction }
  })
}

const convertPayloadToNormalized = (
  payload: WaveformPayload | null
): NormalizedWaveformData | null => {
  if (!payload) {
    return null
  }

  return {
    success: !payload.simulation_error,
    error: payload.simulation_error,
    waveform_data: payload.waveform_data ?? [],
    signals: normalizeSignals(payload.signals),
    waveform_url: payload.waveform_url,
    simulation_log: payload.simulation_log,
  }
}

const convertSimulationResultToNormalized = (result: any): NormalizedWaveformData => {
  if (!result || result.success === false) {
    return {
      success: false,
      error: result?.error ?? 'Simulation failed. Please check your code.',
      waveform_data: [],
      signals: normalizeSignals(result?.signals),
      waveform_url: result?.waveform_url ?? result?.waveform_file,
      simulation_log: result?.log ?? result?.simulation_log,
    }
  }

  return {
    success: true,
    error: undefined,
    waveform_data: result.waveform_data ?? [],
    signals: normalizeSignals(result.signals),
    waveform_url: result.waveform_url ?? result.waveform_file,
    simulation_log: result.log ?? result.simulation_log,
  }
}

function Dashboard() {
  const { user } = useAuth()
  const [code, setCode] = useState('')
  const [analysis, setAnalysis] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'analysis' | 'waveform' | 'insights'>('analysis')
  const [syntaxErrors, setSyntaxErrors] = useState<string[]>([])
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [theme, setTheme] = useState<ThemeOption>('dark')
  const [templateTestbench, setTemplateTestbench] = useState<string>('')
  const [projects, setProjects] = useState<Project[]>([])
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null)
  const [activeFileId, setActiveFileId] = useState<string | null>(null)
  const [isProjectManagerOpen, setIsProjectManagerOpen] = useState(false)
  const [unsavedWorkspace, setUnsavedWorkspace] = useState(false)
  const [waveformResult, setWaveformResult] = useState<NormalizedWaveformData | null>(null)
  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_SIDEBAR_WIDTH)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMentorshipOpen, setIsMentorshipOpen] = useState(false)

  const activeProject = useMemo(() => projects.find((project) => project.id === activeProjectId) ?? null, [projects, activeProjectId])
  const projectFiles = activeProject?.files ?? []
  const activeFile = useMemo(() => projectFiles.find((file) => file.id === activeFileId) ?? null, [projectFiles, activeFileId])

  const handleWaveformUpdate = useCallback(
    (payload: WaveformPayload | null) => {
      const normalized = convertPayloadToNormalized(payload)
      setWaveformResult(normalized)
      if (normalized) {
        setActiveTab('waveform')
      }
    },
    [setActiveTab]
  )

  const handleAnalysisUpdate = useCallback((nextAnalysis: any) => {
    setAnalysis(nextAnalysis)
    setActiveTab('analysis')
  }, [])

  // Real-time syntax checking - Only show critical errors
  useEffect(() => {
    if (!code.trim()) {
      setSyntaxErrors([])
      return
    }
    

    const errors: string[] = []
    const lines = code.split('\n')
    
    lines.forEach((line, index) => {
      const trimmedLine = line.trim()

      // Skip empty lines, comments, system tasks, module declarations, and block keywords
      if (!trimmedLine ||
          trimmedLine.startsWith('//') ||
          trimmedLine.startsWith('/*') ||
          trimmedLine.startsWith('$') ||
          trimmedLine.startsWith('module') ||
          trimmedLine.startsWith('endmodule') ||
          trimmedLine === 'begin' ||
          trimmedLine === 'end') {
        return
      }

      if (trimmedLine.startsWith('assign')) {
        const withoutComment = trimmedLine.split('//')[0].trimEnd()
        const normalized = withoutComment.replace(/\s+$/g, '')
        if (!normalized.endsWith(';')) {
          errors.push(`Line ${index + 1}: Missing semicolon after assign`)
        }
      }
    })

    // Only show if there are real errors (not false positives)
    setSyntaxErrors(errors)
  }, [code])

  useEffect(() => {
    const savedTheme = localStorage.getItem('preferredTheme') as ThemeOption | null
    if (savedTheme) {
      applyTheme(savedTheme)
      setTheme(savedTheme)
      return
    }

    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const defaultTheme: ThemeOption = prefersDark ? 'dark' : 'light'
    applyTheme(defaultTheme)
    setTheme(defaultTheme)
  }, [])

  useEffect(() => {
    const stored = localStorage.getItem('vlsi-projects-v1')
    if (!stored) return
    try {
      const parsed: Project[] = JSON.parse(stored)
      setProjects(parsed)
      if (parsed.length > 0) {
        const [firstProject] = parsed
        setActiveProjectId(firstProject.id)
        const firstFile = firstProject.files[0]
        if (firstFile) {
          setActiveFileId(firstFile.id)
          setCode(firstFile.content)
        } else {
          setActiveFileId(null)
          setCode('')
        }
      }
    } catch (error) {
      console.error('Failed to load projects:', error)
    }
  }, [])

  const applyTheme = (nextTheme: ThemeOption) => {
    document.body.classList.remove('theme-dark', 'theme-light')
    document.body.classList.add(nextTheme === 'light' ? 'theme-light' : 'theme-dark')
  }

  const handleAnalyze = async () => {
    if (!code.trim()) return
    setLoading(true)
    try {
      const result = await analyzeCode(code)
      const {
        waveform_data,
        signals,
        waveform_url,
        simulation_log,
        simulation_error,
        ...rest
      } = result

      setAnalysis(rest)
      const normalized = convertPayloadToNormalized({
        waveform_data,
        signals,
        waveform_url,
        simulation_log,
        simulation_error,
      })
      setWaveformResult(normalized)
      setActiveTab('analysis')
    } catch (error) {
      console.error('Analysis error:', error)
      setAnalysis({
        success: false,
        error: 'Failed to analyze code. Please check your connection.'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDebug = async () => {
    if (!code.trim()) return
    
    setLoading(true)
    try {
      const result = await debugCode(code)
      setAnalysis(result)
      setActiveTab('analysis')
    } catch (error) {
      console.error('Debug error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOptimize = async () => {
    if (!code.trim()) return
    
    setLoading(true)
    try {
      const result = await optimizeCode(code, ['performance', 'readability'])
      setAnalysis(result)
      setActiveTab('analysis')
    } catch (error) {
      console.error('Optimize error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSimulate = async () => {
    if (!code.trim()) return
    
    setLoading(true)
    try {
      const result = await simulateCode(code, templateTestbench)
      const normalized = convertSimulationResultToNormalized(result)
      setWaveformResult(normalized)
      setActiveTab('waveform')
    } catch (error) {
      console.error('Simulation error:', error)
      setWaveformResult({
        success: false,
        error: 'Simulation failed. Please check your code.',
        waveform_data: [],
        signals: [],
        waveform_url: undefined,
        simulation_log: undefined,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleTemplateSelect = (templateCode: string, testbench?: string) => {
    setCode(templateCode)
    setAnalysis(null)
    setWaveformResult(null)
    setTemplateTestbench(testbench || '')
    setActiveTab('analysis')
    if (activeProjectId && activeFileId) {
      updateFileContent(activeProjectId, activeFileId, templateCode)
    }
  }

  const handleSaveCode = () => {
    // Save code to localStorage
    const savedCodes = JSON.parse(localStorage.getItem('savedCodes') || '[]')
    const newCode = {
      id: Date.now(),
      code: code,
      timestamp: new Date().toISOString(),
      name: `Code_${new Date().toLocaleDateString()}_${new Date().toLocaleTimeString()}`
    }
    savedCodes.push(newCode)
    localStorage.setItem('savedCodes', JSON.stringify(savedCodes))
    alert('Code saved successfully!')
  }

  const handleLoadHistory = () => {
    setIsHistoryOpen(true)
  }

  const handleHistoryLoadCode = (savedCode: string) => {
    setCode(savedCode)
    setAnalysis(null)
    setWaveformResult(null)

    if (activeProjectId && activeFileId) {
      setProjects((prev) =>
        prev.map((project) => {
          if (project.id !== activeProjectId) {
            return project
          }

          return {
            ...project,
            updatedAt: new Date().toISOString(),
            files: project.files.map((file) =>
              file.id === activeFileId
                ? {
                    ...file,
                    content: savedCode,
                  }
                : file
            ),
          }
        })
      )
    }

    setUnsavedWorkspace(true)
  }

  const handleOpenMentorship = () => {
    setIsMentorshipOpen(true)
  }

  useEffect(() => {
    const storedWidth = localStorage.getItem('sidebarWidth')
    if (storedWidth) {
      const parsed = Number.parseInt(storedWidth, 10)
      if (!Number.isNaN(parsed)) {
        const clamped = Math.min(MAX_SIDEBAR_WIDTH, Math.max(MIN_SIDEBAR_WIDTH, parsed))
        setSidebarWidth(clamped)
      }
    }

    const storedCollapsed = localStorage.getItem('sidebarCollapsed')
    if (storedCollapsed === 'true') {
      setIsSidebarCollapsed(true)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('sidebarWidth', sidebarWidth.toString())
  }, [sidebarWidth])

  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', isSidebarCollapsed ? 'true' : 'false')
  }, [isSidebarCollapsed])

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
      alert('Failed to copy code')
    }
  }

  const handleOpenSettings = () => {
    setIsSettingsOpen(true)
  }

  const handleThemeChange = (nextTheme: ThemeOption) => {
    setTheme(nextTheme)
    applyTheme(nextTheme)
    localStorage.setItem('preferredTheme', nextTheme)
  }

  const handleThemeToggle = () => {
    const nextTheme: ThemeOption = theme === 'dark' ? 'light' : 'dark'
    handleThemeChange(nextTheme)
  }

  const updateFileContent = (projectId: string, fileId: string, content: string) => {
    setProjects((prev) =>
      prev.map((project) =>
        project.id === projectId
          ? {
              ...project,
              updatedAt: new Date().toISOString(),
              files: project.files.map((file) =>
                file.id === fileId ? { ...file, content } : file
              ),
            }
          : project
      )
    )
    setUnsavedWorkspace(true)
  }

  const handleCodeReplace = useCallback(
    (nextCode: string, testbench?: string) => {
      setCode(nextCode)
      if (typeof testbench === 'string') {
        setTemplateTestbench(testbench)
      }
      setAnalysis(null)
      setWaveformResult(null)
      setActiveTab('analysis')
      if (activeProjectId && activeFileId) {
        updateFileContent(activeProjectId, activeFileId, nextCode)
      }
      setUnsavedWorkspace(true)
    },
    [activeProjectId, activeFileId]
  )

  const handleCodeChange = (value: string) => {
    setCode(value)
    if (activeProjectId && activeFileId) {
      updateFileContent(activeProjectId, activeFileId, value)
    }
  }

  const createProject = (name: string) => {
    const id = (globalThis.crypto?.randomUUID?.() ?? `project-${Date.now()}`)
    const timestamp = new Date().toISOString()
    const newProject: Project = {
      id,
      name,
      files: [],
      createdAt: timestamp,
      updatedAt: timestamp,
    }
    setProjects((prev) => [...prev, newProject])
    setActiveProjectId(id)
    setActiveFileId(null)
    setCode('')
    setAnalysis(null)
    setWaveformResult(null)
    setUnsavedWorkspace(true)
  }

  const deleteProject = (projectId: string) => {
    setProjects((prev) => {
      const filtered = prev.filter((project) => project.id !== projectId)

      if (activeProjectId === projectId) {
        if (filtered.length > 0) {
          const [nextProject] = filtered
          setActiveProjectId(nextProject.id)
          const nextFile = nextProject.files[0]
          if (nextFile) {
            setActiveFileId(nextFile.id)
            setCode(nextFile.content)
          } else {
            setActiveFileId(null)
            setCode('')
          }
        } else {
          setActiveProjectId(null)
          setActiveFileId(null)
          setCode('')
        }
        setAnalysis(null)
        setWaveformResult(null)
      }

      return filtered
    })

    setUnsavedWorkspace(true)
  }

  const selectProject = (projectId: string) => {
    setActiveProjectId(projectId)
    const project = projects.find((p) => p.id === projectId)
    if (project) {
      const nextFile = project.files.find((file) => file.id === activeFileId) || project.files[0]
      if (nextFile) {
        setActiveFileId(nextFile.id)
        setCode(nextFile.content)
      } else {
        setActiveFileId(null)
        setCode('')
      }
    }
  }

  const createFile = (projectId: string, fileName: string) => {
    const fileId = (globalThis.crypto?.randomUUID?.() ?? `file-${Date.now()}`)
    const newFile: ProjectFile = {
      id: fileId,
      name: fileName,
      content: '',
    }
    setProjects((prev) =>
      prev.map((project) =>
        project.id === projectId
          ? {
              ...project,
              updatedAt: new Date().toISOString(),
              files: [...project.files, newFile],
            }
          : project
      )
    )
    setActiveProjectId(projectId)
    setActiveFileId(fileId)
    setCode('')
    setAnalysis(null)
    setWaveformResult(null)
    setUnsavedWorkspace(true)
  }

  const selectFile = (projectId: string, fileId: string) => {
    const project = projects.find((p) => p.id === projectId)
    const file = project?.files.find((f) => f.id === fileId)
    if (!project || !file) return
    setActiveProjectId(projectId)
    setActiveFileId(fileId)
    setCode(file.content)
  }

  const deleteFile = (projectId: string, fileId: string) => {
    setProjects((prev) => {
      return prev.map((project) => {
        if (project.id !== projectId) {
          return project
        }

        const updatedFiles = project.files.filter((file) => file.id !== fileId)
        if (activeProjectId === projectId && activeFileId === fileId) {
          if (updatedFiles.length > 0) {
            const [nextFile] = updatedFiles
            setActiveFileId(nextFile.id)
            setCode(nextFile.content)
          } else {
            setActiveFileId(null)
            setCode('')
          }
          setAnalysis(null)
          setWaveformResult(null)
        }

        return {
          ...project,
          files: updatedFiles,
          updatedAt: new Date().toISOString(),
        }
      })
    })

    setUnsavedWorkspace(true)
  }

  const handleSaveWorkspace = () => {
    try {
      localStorage.setItem('vlsi-projects-v1', JSON.stringify(projects))
      setUnsavedWorkspace(false)
    } catch (error) {
      console.error('Failed to save workspace:', error)
    }
  }

  const outputTabs = useMemo<OutputTabConfig[]>(
    () => [
      {
        id: 'analysis',
        label: 'Analysis',
        icon: FileCode,
        helper:
          analysis == null
            ? 'Run Analyze to receive syntax checks and quality feedback.'
            : analysis.success === false
              ? analysis.error ?? 'Review the issues flagged by the analyzer.'
              : 'AI-driven review with syntax, style, and optimization hints.',
        tone: analysis?.success === false ? 'alert' : 'default',
      },
      {
        id: 'waveform',
        label: 'Waveform',
        icon: Activity,
        helper:
          waveformResult == null
            ? 'Launch a simulation to visualize signal activity.'
            : waveformResult.success
              ? 'Zoom, rename, and inspect captured transitions.'
              : waveformResult.error ?? 'Simulation failed — inspect logs for root cause.',
        tone: waveformResult?.success === false ? 'alert' : waveformResult?.success ? 'success' : 'default',
      },
      {
        id: 'insights',
        label: 'Insights',
        icon: Lightbulb,
        helper: 'Summaries, learning notes, and AI insights tailored to your progress.',
        tone: 'default',
      },
    ],
    [analysis, waveformResult]
  )

  const activeTabMeta = outputTabs.find((tab) => tab.id === activeTab)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 text-slate-800">
      <Header theme={theme} onThemeToggle={handleThemeToggle} />

      <div className="flex">
        <Sidebar
          onSaveCode={handleSaveCode}
          onLoadHistory={handleLoadHistory}
          onOpenSettings={handleOpenSettings}
          projects={projects}
          activeProjectId={activeProjectId}
          activeFileId={activeFileId}
          onSelectProject={selectProject}
          onSelectFile={selectFile}
          onCreateProject={createProject}
          onCreateFile={createFile}
          onDeleteProject={deleteProject}
          onDeleteFile={deleteFile}
          onSaveWorkspace={handleSaveWorkspace}
          unsavedWorkspace={unsavedWorkspace}
          expandedWidth={sidebarWidth}
          collapsedWidth={COLLAPSED_SIDEBAR_WIDTH}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapsed={setIsSidebarCollapsed}
          onWidthChange={setSidebarWidth}
          onOpenMentorship={handleOpenMentorship}
          theme={theme}
        />

        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          theme={theme}
          onThemeChange={handleThemeChange}
        />
        <ProjectManagerModal
          isOpen={isProjectManagerOpen}
          onClose={() => setIsProjectManagerOpen(false)}
          projects={projects}
          activeProjectId={activeProjectId}
          activeFileId={activeFileId}
          onCreateProject={createProject}
          onSelectProject={selectProject}
          onCreateFile={createFile}
          onSelectFile={selectFile}
          onDeleteProject={deleteProject}
          onDeleteFile={deleteFile}
          onSaveProject={handleSaveWorkspace}
        />

        <main className="flex-1 overflow-auto px-4 py-6">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
            {user && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wide text-slate-400">Welcome back</p>
                <h2 className="text-xl font-semibold text-slate-900">{user.name ?? 'VLSI Learner'} 👋</h2>
                <p className="mt-1 text-sm text-slate-500">Ready to design some amazing digital circuits?</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleAnalyze}
                  disabled={loading || !code.trim()}
                  className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <FileCode size={18} />
                  Analyze Code
                </button>
                <button
                  onClick={handleDebug}
                  disabled={loading || !code.trim()}
                  className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 font-medium text-white transition-colors hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <Stethoscope size={18} />
                  Debug
                </button>
                <button
                  onClick={handleOptimize}
                  disabled={loading || !code.trim()}
                  className="flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 font-medium text-white transition-colors hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <SlidersHorizontal size={18} />
                  Optimize
                </button>
                <button
                  onClick={handleSimulate}
                  disabled={loading || !code.trim()}
                  className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 font-medium text-white transition-colors hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <PlayCircle size={18} />
                  Simulate
                </button>
              </div>
              <TemplateSelector onSelect={(template) => handleTemplateSelect(template.code, template.testbench)} />
            </div>

            {syntaxErrors.length > 0 && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 flex-shrink-0 text-rose-500" size={20} />
                  <div className="flex-1 text-slate-700">
                    <h3 className="mb-2 font-semibold text-rose-600">Syntax Errors Detected</h3>
                    <ul className="space-y-1 text-sm">
                      {syntaxErrors.slice(0, 5).map((error, index) => (
                        <li key={index}>• {error}</li>
                      ))}
                      {syntaxErrors.length > 5 && (
                        <li className="text-slate-500">... and {syntaxErrors.length - 5} more</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="space-y-6">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                  <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-400">Project Workspace</p>
                      <h2 className="text-lg font-semibold text-slate-900">{activeProject?.name ?? 'Standalone Editor'}</h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {syntaxErrors.length > 0 && (
                        <span className="inline-flex items-center rounded-full bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-600">
                          {syntaxErrors.length} error{syntaxErrors.length > 1 ? 's' : ''}
                        </span>
                      )}
                      <button
                        onClick={handleCopyCode}
                        className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 transition-colors hover:border-slate-300"
                        title="Copy code"
                      >
                        <Copy size={14} />
                        {copied ? 'Copied!' : 'Copy'}
                      </button>
                      <button
                        onClick={handleSaveCode}
                        className="flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-1.5 text-sm text-white transition-colors hover:bg-primary-700"
                        title="Save code"
                      >
                        <Save size={14} />
                        Save
                      </button>
                      <button
                        onClick={() => setIsProjectManagerOpen(true)}
                        className={`flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                          unsavedWorkspace
                            ? 'border-amber-300 bg-amber-100 text-amber-700 hover:bg-amber-200'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                        title="Open project manager"
                      >
                        <FolderOpen size={14} />
                        Projects
                        {unsavedWorkspace && <span className="ml-1 text-xs uppercase tracking-wide">• Unsaved</span>}
                      </button>
                    </div>
                  </div>

                  {projectFiles.length > 0 && (
                    <div className="border-b border-slate-200 bg-white/80">
                      <div className="flex items-center gap-2 overflow-x-auto px-4 py-2 text-sm">
                        {projectFiles.map((file) => (
                          <button
                            key={file.id}
                            onClick={() => selectFile(activeProject!.id, file.id)}
                            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 transition-colors ${
                              file.id === activeFileId
                                ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm'
                                : 'border-transparent text-slate-500 hover:bg-slate-100'
                            }`}
                            title={file.name}
                          >
                            <FileCode size={14} />
                            <span className="truncate max-w-[160px]">{file.name}</span>
                            <span className="text-[10px] text-slate-400">{file.content.length} ch</span>
                          </button>
                        ))}
                        <button
                          onClick={() => setIsProjectManagerOpen(true)}
                          className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:border-primary-300 hover:text-primary-600"
                          title="Manage files"
                        >
                          Manage files
                        </button>
                      </div>
                    </div>
                  )}

                  <CodeEditor value={code} onChange={handleCodeChange} />
                </div>

                <CircuitDiagram code={code} />
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {outputTabs.map((tab) => {
                      const Icon = tab.icon
                      const isActive = activeTab === tab.id
                      let variantClasses = 'border-transparent text-slate-500 hover:bg-slate-100'
                      if (tab.tone === 'alert') {
                        variantClasses = isActive
                          ? 'border-rose-500 bg-rose-600 text-white shadow-sm'
                          : 'border-rose-200 text-rose-600 hover:bg-rose-50'
                      } else if (tab.tone === 'success') {
                        variantClasses = isActive
                          ? 'border-emerald-500 bg-emerald-600 text-white shadow-sm'
                          : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                      } else if (isActive) {
                        variantClasses = 'border-primary-500 bg-primary-600 text-white shadow-sm'
                      }

                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 ${variantClasses}`}
                        >
                          <Icon size={16} />
                          <span>{tab.label}</span>
                        </button>
                      )
                    })}
                  </div>
                  {activeTabMeta && (
                    <p
                      className={`mt-3 text-sm ${
                        activeTabMeta.tone === 'alert'
                          ? 'text-rose-600'
                          : activeTabMeta.tone === 'success'
                            ? 'text-emerald-600'
                            : 'text-slate-500'
                      }`}
                    >
                      {activeTabMeta.helper}
                    </p>
                  )}
                </div>

                <div className="h-[600px] overflow-auto">
                  {activeTab === 'analysis' && <AnalysisPanel analysis={analysis} loading={loading} />}
                  {activeTab === 'waveform' && <WaveformViewer data={waveformResult} loading={loading} />}
                  {activeTab === 'insights' && (
                    <div className="space-y-5 p-6 text-slate-700">
                      <section className="space-y-2">
                        <h3 className="text-lg font-semibold text-slate-900">Daily Progress Snapshot</h3>
                        <p className="text-sm text-slate-500">
                          Keep track of how your sessions evolve. This summary combines your latest analysis, optimization,
                          and simulation runs.
                        </p>
                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <h4 className="text-sm font-semibold text-slate-600">Code Quality</h4>
                            <p className="mt-1 text-2xl font-bold text-primary-600">
                              {analysis?.code_quality_score ?? '—'}
                              <span className="ml-1 text-sm font-medium text-slate-500">/100</span>
                            </p>
                            <p className="mt-3 text-xs text-slate-500">
                              {analysis?.code_quality_score
                                ? 'Higher scores mean fewer issues and more polished RTL design.'
                                : 'Run an analysis to generate a quality score.'}
                            </p>
                          </div>
                          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <h4 className="text-sm font-semibold text-slate-600">Simulation Status</h4>
                            <p className="mt-1 text-lg font-semibold">
                              {waveformResult?.success
                                ? '✅ Successful'
                                : waveformResult?.error
                                  ? '⚠️ Needs Attention'
                                  : '—'}
                            </p>
                            <p className="mt-2 text-xs text-slate-500">
                              {waveformResult?.success
                                ? 'Review the waveform for hazards or unexpected transitions.'
                                : waveformResult?.error
                                  ? waveformResult.error
                                  : 'Run a simulation to populate this section.'}
                            </p>
                          </div>
                        </div>
                      </section>

                      {analysis?.suggestions && analysis.suggestions.length > 0 && (
                        <section className="space-y-3">
                          <h3 className="text-lg font-semibold text-slate-900">AI Suggestions</h3>
                          <ul className="space-y-2 list-disc pl-5 text-sm">
                            {analysis.suggestions.slice(0, 4).map((item: any, index: number) => (
                              <li key={index} className="text-slate-600">
                                <span className="font-semibold text-slate-800">{item.title ?? 'Suggestion'}:</span>{' '}
                                <span>{item.description ?? item.educational_context ?? 'Review recommended changes.'}</span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      )}

                      {waveformResult?.waveform_data && waveformResult.waveform_data.length > 0 && (
                        <section className="space-y-3">
                          <h3 className="text-lg font-semibold text-slate-900">Waveform Highlights</h3>
                          <p className="text-sm text-slate-500">
                            Signals captured from your latest run are listed below. Inspect the viewer tab for full details.
                          </p>
                          <div className="grid gap-3 sm:grid-cols-2">
                            {waveformResult.waveform_data.slice(0, 4).map((trace: any, index: number) => (
                              <div key={index} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                                <h4 className="text-sm font-semibold text-slate-700">{trace.signal ?? `Signal ${index + 1}`}</h4>
                                <p className="mt-1 text-xs text-slate-500">
                                  {trace.values ? `${trace.values.length} captured transitions` : 'Inspect waveform viewer'}
                                </p>
                              </div>
                            ))}
                          </div>
                        </section>
                      )}

                      {(analysis?.educational_notes || []).length > 0 && (
                        <section className="space-y-3">
                          <h3 className="text-lg font-semibold text-slate-900">Learning Notes</h3>
                          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                            <ul className="space-y-2 list-disc pl-5 text-sm text-slate-600">
                              {analysis.educational_notes.slice(0, 5).map((note: string, index: number) => (
                                <li key={index}>{note}</li>
                              ))}
                            </ul>
                          </div>
                        </section>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
              <h3 className="text-xl font-bold text-slate-900">Learning Resources</h3>
              <p className="mt-1 text-sm text-slate-500">
                Level up your RTL design skills with curated tutorials and best practices.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                <article className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <h4 className="font-semibold text-primary-600">Getting Started</h4>
                  <p className="mt-2 text-sm text-slate-600">
                    Learn Verilog basics, module structure, and foundational syntax with interactive examples.
                  </p>
                </article>
                <article className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <h4 className="font-semibold text-primary-600">Best Practices</h4>
                  <p className="mt-2 text-sm text-slate-600">
                    Explore naming conventions, coding standards, and design reviews that scale to complex projects.
                  </p>
                </article>
                <article className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <h4 className="font-semibold text-primary-600">Advanced Topics</h4>
                  <p className="mt-2 text-sm text-slate-600">
                    Dive into FSM design, timing analysis, synthesis optimization, and verification workflows.
                  </p>
                </article>
              </div>
            </section>

            <footer className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-700">AI VLSI Mentor {APP_VERSION}</span>
                  {activeProject && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-600">
                      <FolderOpen size={14} />
                      {activeProject.name}
                    </span>
                  )}
                  {activeFile && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      <FileCode size={14} />
                      {activeFile.name}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="transition-colors hover:text-primary-600"
                  >
                    GitHub
                  </a>
                  <a
                    href="https://verilog-docs.example.com"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="transition-colors hover:text-primary-600"
                  >
                    Docs
                  </a>
                  <a
                    href="mailto:contact@vlsimentor.io"
                    className="transition-colors hover:text-primary-600"
                  >
                    Contact
                  </a>
                </div>
              </div>
            </footer>
          </div>
        </main>
      </div>

      <HistoryModal isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} onLoadCode={handleHistoryLoadCode} />
      <MentorshipModal isOpen={isMentorshipOpen} onClose={() => setIsMentorshipOpen(false)} />
      <AIChatBar
        code={code}
        waveform={waveformResult}
        analysis={analysis}
        onWaveformUpdate={handleWaveformUpdate}
        onCodeReplace={handleCodeReplace}
        onAnalysisUpdate={handleAnalysisUpdate}
      />
    </div>
  )
}

export default Dashboard
