import { useState } from 'react'
import { Github, BookOpen, LogOut, User, X, Sun, Moon, Sparkles } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import type { ThemeOption } from './SettingsModal'

type HeaderProps = {
  theme: ThemeOption
  onThemeToggle: () => void
}

const Header = ({ theme, onThemeToggle }: HeaderProps) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isTutorialOpen, setIsTutorialOpen] = useState(false)
  const isDark = theme === 'dark'

  const handleLogout = () => {
    logout()
    navigate('/')
  }
  return (
    <>
      <header
        className={`border-b transition-colors duration-300 ${
          isDark
            ? 'bg-slate-900 border-slate-800 shadow-lg'
            : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-xl p-2 ${
                isDark
                  ? 'bg-primary-500/20 text-primary-200'
                  : 'bg-primary-100 text-primary-600'
              }`}
            >
              <Sparkles size={26} />
            </div>
            <div>
              <h1
                className={`text-2xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}
              >
                AI-powered VLSI Design Assistant
              </h1>
              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Your personal mentor for Verilog &amp; digital design
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsTutorialOpen(true)}
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                isDark
                  ? 'text-slate-300 hover:text-white'
                  : 'border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
              } ${isDark ? '' : 'bg-white'}`}
            >
              <BookOpen size={18} />
              <span className="hidden md:inline">Tutorials</span>
            </button>
            <a
              href="#"
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                isDark
                  ? 'text-slate-300 hover:text-white'
                  : 'border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
              } ${isDark ? '' : 'bg-white'}`}
            >
              <Github size={18} />
              <span className="hidden md:inline">GitHub</span>
            </a>
            <button
              type="button"
              onClick={onThemeToggle}
              className={`group relative flex items-center gap-3 rounded-full border px-2 py-1 text-sm font-medium transition-all duration-300 ${
                isDark
                  ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-primary-500/60 hover:text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-primary-300 hover:text-primary-700'
              }`}
              aria-label="Toggle theme"
            >
              <span
                className={`relative flex h-8 w-14 items-center rounded-full transition-colors duration-300 ${
                  isDark
                    ? 'bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600'
                    : 'bg-gradient-to-r from-primary-100 via-primary-200 to-primary-300'
                }`}
              >
                <span
                  className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full border bg-white text-slate-500 shadow-sm transition-transform duration-300 ${
                    isDark ? 'translate-x-6 border-slate-600 text-amber-300' : 'border-primary-200'
                  }`}
                >
                  {isDark ? <Sun size={16} /> : <Moon size={16} />}
                </span>
                <Sun size={14} className={`ml-2 text-amber-300 transition-opacity ${isDark ? 'opacity-100' : 'opacity-40'}`} />
                <Moon size={14} className={`ml-auto mr-2 text-slate-600 transition-opacity ${isDark ? 'opacity-40' : 'opacity-100'}`} />
              </span>
              <span className="hidden md:inline">{isDark ? 'Switch to Light' : 'Switch to Dark'}</span>
            </button>

            {user && (
              <div
                className={`flex items-center gap-3 border-l pl-4 ${
                  isDark ? 'border-slate-700' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  {user.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name ?? 'User avatar'}
                      className={`h-8 w-8 rounded-full border-2 ${
                        isDark ? 'border-primary-400' : 'border-primary-500'
                      }`}
                    />
                  ) : (
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        isDark ? 'bg-primary-500/30 text-primary-200' : 'bg-primary-100 text-primary-600'
                      }`}
                    >
                      <User size={16} />
                    </div>
                  )}
                  <span className={`hidden text-sm md:inline ${isDark ? 'text-white' : 'text-slate-700'}`}>
                    {user.name}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-full bg-red-500 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-600"
                >
                  <LogOut size={16} />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {isTutorialOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
          <div
            className={`relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border shadow-2xl transition-colors ${
              isDark ? 'border-slate-700 bg-slate-900 text-slate-100' : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <button
              type="button"
              onClick={() => setIsTutorialOpen(false)}
              className={`absolute right-4 top-4 transition-colors ${
                isDark ? 'text-slate-400 hover:text-white' : 'text-slate-400 hover:text-slate-600'
              }`}
              aria-label="Close tutorial"
            >
              <X size={20} />
            </button>

            <div className="space-y-4 p-6">
              <div>
                <h2 className={`mb-2 text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Project Title
                </h2>
                <p className={`font-semibold ${isDark ? 'text-primary-300' : 'text-primary-600'}`}>
                  AI-Driven VLSI Design Assistant for Students
                </p>
              </div>

              <section className="space-y-2">
                <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Overview
                </h3>
                <p>
                  This project presents an AI-powered web application designed to serve as a personal mentor for Electronics and Communication Engineering (ECE) students learning VLSI (Very Large Scale Integration) design. The assistant empowers students by simplifying the complex and challenging process of digital circuit design, providing intelligent support for writing, debugging, optimizing Verilog code, and simulating circuits.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Problem Statement
                </h3>
                <p>
                  VLSI design education poses significant challenges for students, who must transition from theoretical knowledge to practical implementation. Beginners face difficulties with writing and debugging Verilog, understanding timing diagrams, and navigating complex Electronic Design Automation (EDA) tools, which are often expensive and not user-friendly for students. These hurdles slow student progress and limit effective learning.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Vision
                </h3>
                <p>
                  To create an AI-driven personal mentor that simplifies the VLSI design learning journey, making complex concepts accessible and providing interactive, real-time feedback. This platform aims to bridge the gap between classroom theory and hands-on-practice seamlessly, fostering deeper understanding and skill development.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Key Features
                </h3>
                <ul className={`list-inside list-disc space-y-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  <li>
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Real-time Error Detection:
                    </span>{' '}
                    Automatically detects syntax and logic errors in uploaded Verilog code, making debugging efficient.
                  </li>
                  <li>
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      AI-Powered Optimization Suggestions:
                    </span>{' '}
                    Provides intelligent recommendations to enhance code efficiency and circuit performance.
                  </li>
                  <li>
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Automated Visualization:
                    </span>{' '}
                    Generates timing diagrams and waveforms automatically to help students grasp circuit behavior visually.
                  </li>
                  <li>
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Simplified Educational Explanations:
                    </span>{' '}
                    Presents clear, easy-to-understand guidance instead of cryptic error logs.
                  </li>
                  <li>
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Hardware Deployment Support:
                    </span>{' '}
                    Optionally enables deployment of designs on FPGA and microcontroller platforms such as Xilinx, Intel, STM32, and Arduino for real-world testing.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Innovation and Impact
                </h3>
                <p>
                  This project uniquely combines VLSI design, artificial intelligence, and education into a cohesive platform tailored for students. It prioritizes simplicity and clarity while enabling practical, career-aligned skills development. The result is a potential revolution in teaching digital design across academic institutions worldwide.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Technical Architecture
                </h3>
                <ul className={`list-inside list-disc space-y-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  <li>
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Backend:
                    </span>{' '}
                    Developed using Python frameworks Flask and FastAPI. AI functionalities employ PyTorch and TensorFlow.
                  </li>
                  <li>
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Simulation:
                    </span>{' '}
                    Incorporates Icarus Verilog and Verilator for compiling and verifying designs.
                  </li>
                  <li>
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Frontend:
                    </span>{' '}
                    Uses React.js with Monaco Editor for code editing and WaveDrom/GTKWave for waveform visualization.
                  </li>
                  <li>
                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      Hardware Integration:
                    </span>{' '}
                    Supports FPGA and microcontroller targets for hardware implementation.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Team
                </h3>
                <p>
                  The project is developed by a dedicated team of four 2nd-year ECE students passionate about simplifying VLSI education and enabling peers to achieve mastery in chip design.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Conclusion
                </h3>
                <p>
                  The AI-Driven VLSI Design Assistant is an educational breakthrough that empowers students to design, debug, optimize, simulate, and deploy digital circuits with confidence. It addresses critical educational gaps and offers a scalable vision for the future of VLSI learning.
                </p>
              </section>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Header
