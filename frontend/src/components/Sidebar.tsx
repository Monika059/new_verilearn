import React, { useEffect, useMemo, useRef, useState } from "react"
import { useAuth } from "../contexts/AuthContext"
import {
  User,
  History,
  Save,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  FolderPlus,
  FilePlus,
  HardDrive,
  Trash2,
  Map,
  ChevronDown,
  ChevronUp,
  FolderTree,
  FileStack,
} from "lucide-react"
import type { Project } from "./ProjectManagerModal"
import type { ThemeOption } from "./SettingsModal"

interface SidebarProps {
  onSaveCode?: () => void
  onLoadHistory?: () => void
  onOpenSettings?: () => void
  projects: Project[]
  activeProjectId: string | null
  activeFileId: string | null
  onSelectProject: (projectId: string) => void
  onSelectFile: (projectId: string, fileId: string) => void
  onCreateProject: (name: string) => void
  onCreateFile: (projectId: string, fileName: string) => void
  onDeleteProject: (projectId: string) => void
  onDeleteFile: (projectId: string, fileId: string) => void
  onSaveWorkspace: () => void
  unsavedWorkspace: boolean
  expandedWidth: number
  collapsedWidth?: number
  isCollapsed: boolean
  onToggleCollapsed: (collapsed: boolean) => void
  onWidthChange: (width: number) => void
  onOpenMentorship: () => void
  theme: ThemeOption
}

const MIN_WIDTH = 240
const MAX_WIDTH = 420

const Sidebar: React.FC<SidebarProps> = ({
  onSaveCode,
  onLoadHistory,
  onOpenSettings,
  projects,
  activeProjectId,
  activeFileId,
  onSelectProject,
  onSelectFile,
  onCreateProject,
  onCreateFile,
  onDeleteProject,
  onDeleteFile,
  onSaveWorkspace,
  unsavedWorkspace,
  expandedWidth,
  collapsedWidth = 64,
  isCollapsed,
  onToggleCollapsed,
  onWidthChange,
  onOpenMentorship,
  theme,
}) => {
  const { user, logout } = useAuth()
  const [newProjectName, setNewProjectName] = useState("")
  const [newFileName, setNewFileName] = useState("")
  const [projectsExpanded, setProjectsExpanded] = useState(true)
  const [filesExpanded, setFilesExpanded] = useState(true)

  const isDark = theme === "dark"
  const borderColor = isDark ? "border-slate-700" : "border-slate-200"
  const surfaceCard = isDark ? "bg-slate-900/60 border-slate-700" : "bg-white/70 border-slate-200"
  const textPrimary = isDark ? "text-white" : "text-slate-900"
  const textSecondary = isDark ? "text-slate-300" : "text-slate-500"
  const navButtonStyle = isDark
    ? "text-slate-300 hover:bg-slate-800/80 hover:text-white"
    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  const sectionLabelColor = isDark ? "text-slate-300" : "text-slate-500"
  const sectionCard = isDark ? "bg-slate-900/70 border-slate-700" : "bg-white border-slate-200 shadow-sm"
  const inputClasses = isDark
    ? "border-slate-700 bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:ring-primary-500/60"
    : "border-slate-200 bg-white text-slate-700 placeholder:text-slate-400 focus:ring-primary-400/50"
  const actionButtonClasses = isDark
    ? "flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
    : "flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 transition-colors hover:border-primary-300 hover:text-primary-700"

  const activeProject = useMemo(
    () => projects.find((project) => project.id === activeProjectId) ?? null,
    [projects, activeProjectId]
  )

  const width = isCollapsed ? collapsedWidth : expandedWidth
  const sidebarRef = useRef<HTMLDivElement | null>(null)
  const sidebarWidthClass = useMemo(() => `w-[var(--sidebar-width)]`, [])

  useEffect(() => {
    const node = sidebarRef.current
    if (node) {
      node.style.setProperty("--sidebar-width", `${width}px`)
    }
  }, [width])

  const handleCreateProject = () => {
    const trimmed = newProjectName.trim()
    if (!trimmed) return
    onCreateProject(trimmed)
    setNewProjectName("")
  }

  const handleCreateFile = () => {
    if (!activeProject) return
    const trimmed = newFileName.trim()
    if (!trimmed) return
    onCreateFile(activeProject.id, trimmed)
    setNewFileName("")
  }

  const handleToggleProjectsSection = () => setProjectsExpanded((previous) => !previous)
  const handleToggleFilesSection = () => setFilesExpanded((previous) => !previous)

  const ensureSidebarExpanded = () => {
    if (isCollapsed) {
      onToggleCollapsed(false)
    }
  }

  const navigationItems = [
    {
      id: "history",
      label: "History",
      icon: History,
      onClick: () => onLoadHistory?.(),
    },
    {
      id: "projects",
      label: "Projects",
      icon: FolderTree,
      onClick: () => {
        ensureSidebarExpanded()
        setProjectsExpanded(true)
      },
    },
    {
      id: "files",
      label: "Files",
      icon: FileStack,
      onClick: () => {
        ensureSidebarExpanded()
        setFilesExpanded(true)
      },
    },
    {
      id: "mentorship",
      label: "Mentorship",
      icon: Map,
      onClick: () => onOpenMentorship(),
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
      onClick: () => onOpenSettings?.(),
    },
  ]

  const handleResizePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isCollapsed) return
    event.preventDefault()
    event.stopPropagation()

    const startX = event.clientX
    const startWidth = width

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const delta = moveEvent.clientX - startX
      const nextWidth = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, startWidth + delta))
      onWidthChange(nextWidth)
    }

    const handlePointerUp = () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerup", handlePointerUp)
    }

    window.addEventListener("pointermove", handlePointerMove)
    window.addEventListener("pointerup", handlePointerUp)
  }

  const handleToggleCollapsed = () => {
    onToggleCollapsed(!isCollapsed)
  }

  if (!user) {
    return null
  }

  return (
    <aside
      ref={sidebarRef}
      className={`relative transition-[width] duration-300 flex flex-col flex-shrink-0 ${
        isDark ? "bg-slate-900 border-r border-slate-800" : "bg-white border-r border-slate-200 shadow-sm"
      } ${sidebarWidthClass}`}
    >
      <button
        onClick={handleToggleCollapsed}
        className={`absolute -right-3 top-6 rounded-full p-1 border z-30 transition-colors ${
          isDark
            ? "bg-slate-700 hover:bg-slate-600 text-white border-slate-600"
            : "bg-white hover:bg-slate-100 text-slate-600 border-slate-200 shadow"
        }`}
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      <div className={`p-4 border-b ${borderColor}`}>
        <div
          className={`relative flex items-center gap-3 rounded-2xl border px-3 py-3 transition-all duration-300 ${surfaceCard} ${
            isCollapsed ? "justify-center" : "shadow-sm"
          }`}
        >
          <div
            className={`relative flex h-12 w-12 items-center justify-center rounded-xl border-2 ${
              isDark
                ? "border-primary-500/80 bg-gradient-to-br from-slate-800 to-slate-900"
                : "border-primary-400 bg-gradient-to-br from-slate-50 to-white"
            }`}
          >
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name ?? "User avatar"}
                className="h-10 w-10 rounded-lg object-cover"
              />
            ) : (
              <User size={22} className={isDark ? "text-primary-200" : "text-primary-500"} />
            )}
          </div>

          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs uppercase tracking-wide text-primary-400/80">Mentored by Cascade</p>
              <h3 className={`mt-0.5 truncate text-base font-semibold ${textPrimary}`}>
                {user.name ?? "VLSI Learner"}
              </h3>
              <p className={`truncate text-xs ${textSecondary}`}>{user.email}</p>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-2">
          {navigationItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={item.onClick}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 transition-colors ${navButtonStyle}`}
                title={item.label}
              >
                <item.icon size={20} />
                {!isCollapsed && <span>{item.label}</span>}
              </button>
            </li>
          ))}
        </ul>

        {!isCollapsed && (
          <div className="mt-6 space-y-5">
            <section className={`rounded-2xl border p-4 transition-colors ${sectionCard}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FolderTree size={16} className={isDark ? 'text-primary-200' : 'text-primary-500'} />
                  <span className={`text-xs font-semibold uppercase tracking-wide ${sectionLabelColor}`}>Projects</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleToggleProjectsSection}
                    className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition-colors ${
                      isDark
                        ? 'bg-slate-800 text-primary-200 hover:bg-slate-700'
                        : 'bg-slate-100 text-primary-600 hover:bg-primary-100'
                    }`}
                    title="Toggle projects section"
                  >
                    {projectsExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    <span className="hidden sm:inline">{projectsExpanded ? 'Hide' : 'Show'}</span>
                  </button>
                  <button
                    onClick={handleCreateProject}
                    className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold transition-colors ${
                      isDark
                        ? 'bg-primary-500/20 text-primary-100 hover:bg-primary-500/30'
                        : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                    }`}
                    title="Create project"
                  >
                    <FolderPlus size={14} />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {projectsExpanded && (
                <div className="mt-3 max-h-44 space-y-1 overflow-y-auto pr-1">
                  {projects.length === 0 ? (
                    <p className={`text-xs ${textSecondary}`}>No projects yet. Add one above.</p>
                  ) : (
                    projects.map((project) => (
                      <button
                        key={project.id}
                        onClick={() => onSelectProject(project.id)}
                        className={`group relative flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                          project.id === activeProjectId
                            ? isDark
                              ? 'border-primary-500 bg-primary-500/20 text-white'
                              : 'border-primary-500 bg-primary-50 text-primary-700'
                            : isDark
                            ? 'border-slate-700 bg-slate-900 hover:border-primary-400/70 hover:bg-slate-800/70 text-slate-300'
                            : 'border-slate-200 bg-white hover:border-primary-300 hover:bg-slate-100 text-slate-600'
                        }`}
                        title={project.name}
                      >
                        <span className="flex-1 truncate">{project.name}</span>
                        <span className={`text-[10px] ${textSecondary}`}>
                          {new Date(project.updatedAt).toLocaleDateString()}
                        </span>
                        <span className="absolute -right-2 top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            onClick={(event) => {
                              event.stopPropagation()
                              onDeleteProject(project.id)
                            }}
                            className={`flex items-center justify-center rounded-full p-1 ${
                              isDark
                                ? 'bg-red-500/20 text-red-200 hover:bg-red-500/40'
                                : 'bg-red-100 text-red-500 hover:bg-red-200'
                            }`}
                            title="Delete project"
                          >
                            <Trash2 size={14} />
                          </button>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(event) => setNewProjectName(event.target.value)}
                  placeholder="New project name"
                  className={`flex-1 rounded-lg border px-3 py-2 text-xs focus:outline-none focus:ring-2 ${inputClasses}`}
                />
                <button
                  onClick={handleCreateProject}
                  className={`flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    isDark
                      ? 'bg-primary-500/20 text-primary-100 hover:bg-primary-500/30'
                      : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                  }`}
                  title="Create project"
                >
                  <FolderPlus size={14} />
                  <span>Add</span>
                </button>
              </div>
            </section>

            <section className={`rounded-2xl border p-4 transition-colors ${sectionCard}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileStack size={16} className={isDark ? 'text-primary-200' : 'text-primary-500'} />
                  <span className={`text-xs font-semibold uppercase tracking-wide ${sectionLabelColor}`}>Files</span>
                </div>
                <button
                  onClick={handleToggleFilesSection}
                  className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition-colors ${
                    isDark
                      ? 'bg-slate-800 text-primary-200 hover:bg-slate-700'
                      : 'bg-slate-100 text-primary-600 hover:bg-primary-100'
                  }`}
                  title="Toggle files section"
                >
                  {filesExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  <span className="hidden sm:inline">{filesExpanded ? 'Hide' : 'Show'}</span>
                </button>
              </div>

              {filesExpanded && (
                <div className="mt-3 max-h-44 space-y-1 overflow-y-auto pr-1">
                  {!activeProject ? (
                    <p className={`text-xs ${textSecondary}`}>Select a project to manage its files.</p>
                  ) : activeProject.files.length === 0 ? (
                    <p className={`text-xs ${textSecondary}`}>No files yet. Add one below.</p>
                  ) : (
                    activeProject.files.map((file) => (
                      <button
                        key={file.id}
                        onClick={() => onSelectFile(activeProject.id, file.id)}
                        className={`group relative flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                          file.id === activeFileId
                            ? isDark
                              ? 'border-primary-500 bg-primary-500/20 text-white'
                              : 'border-primary-500 bg-primary-50 text-primary-700'
                            : isDark
                            ? 'border-slate-700 bg-slate-900 hover:border-primary-400/70 hover:bg-slate-800/70 text-slate-300'
                            : 'border-slate-200 bg-white hover:border-primary-300 hover:bg-slate-100 text-slate-600'
                        }`}
                        title={file.name}
                      >
                        <span className="flex-1 truncate">{file.name}</span>
                        <span className={`text-[10px] ${textSecondary}`}>
                          {file.content.length > 0 ? `${file.content.length} ch` : 'Empty'}
                        </span>
                        <span className="absolute -right-2 top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100">
                          <button
                            onClick={(event) => {
                              event.stopPropagation()
                              onDeleteFile(activeProject.id, file.id)
                            }}
                            className={`flex items-center justify-center rounded-full p-1 ${
                              isDark
                                ? 'bg-red-500/20 text-red-200 hover:bg-red-500/40'
                                : 'bg-red-100 text-red-500 hover:bg-red-200'
                            }`}
                            title="Delete file"
                          >
                            <Trash2 size={14} />
                          </button>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newFileName}
                  onChange={(event) => setNewFileName(event.target.value)}
                  placeholder={activeProject ? "New file name" : "Select a project first"}
                  className={`flex-1 rounded-lg border px-3 py-2 text-xs focus:outline-none focus:ring-2 ${inputClasses}`}
                  disabled={!activeProject}
                />
                <button
                  onClick={handleCreateFile}
                  disabled={!activeProject}
                  className={`flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    !activeProject
                      ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                      : isDark
                        ? 'bg-primary-500/20 text-primary-100 hover:bg-primary-500/30'
                        : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                  }`}
                  title="Add file"
                >
                  <FilePlus size={14} />
                  <span>Add</span>
                </button>
              </div>
            </section>

            <section className={`rounded-2xl border p-4 transition-colors ${sectionCard}`}>
              <div className="flex items-center gap-2">
                <HardDrive size={16} className={isDark ? 'text-primary-200' : 'text-primary-500'} />
                <h3 className={`text-sm font-semibold ${textPrimary}`}>Workspace</h3>
              </div>
              <p className={`mt-1 text-xs ${textSecondary}`}>
                Keep your projects synced and ready for collaboration.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {onSaveCode && (
                  <button
                    onClick={onSaveCode}
                    className={actionButtonClasses}
                    title="Save the currently open code snippet"
                  >
                    <Save size={16} />
                    <span>Quick save</span>
                  </button>
                )}
                <button
                  onClick={onSaveWorkspace}
                  className={`${actionButtonClasses} ${unsavedWorkspace ? 'ring-2 ring-amber-400/60' : ''}`}
                  title="Persist all project changes"
                >
                  <HardDrive size={16} />
                  <span>Persist workspace</span>
                </button>
              </div>
              {unsavedWorkspace && (
                <p className="mt-2 text-xs font-medium text-amber-500">
                  • You have unsaved changes waiting to be stored.
                </p>
              )}
            </section>
          </div>
        )}
      </nav>

      <div className={`p-4 border-t ${borderColor}`}>
        <button
          onClick={logout}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
            isDark
              ? 'text-red-400 hover:bg-red-900/20 hover:text-red-300'
              : 'text-red-500 hover:bg-red-100'
          }`}
          title="Logout"
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>

      {!isCollapsed && (
        <div
          className="absolute top-0 right-0 h-full w-1 cursor-col-resize bg-transparent"
          onPointerDown={handleResizePointerDown}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar"
        />
      )}
    </aside>
  )
}

export default Sidebar
