import { AlertCircle, CheckCircle, Info, Lightbulb, Zap, BookOpen, Loader2 } from 'lucide-react'

interface SyntaxIssue {
  message: string
  line?: number
}

interface Suggestion {
  title?: string
  description?: string
  educational_context?: string
}

interface OptimizationSuggestion {
  optimization?: string
  title?: string
  benefit?: string
  description?: string
  explanation?: string
}

interface FixStep {
  step?: string
  explanation?: string
}

interface AnalysisResult {
  success?: boolean
  error?: string
  code_quality_score?: number
  syntax_errors?: SyntaxIssue[]
  warnings?: SyntaxIssue[]
  suggestions?: Suggestion[]
  optimizations?: OptimizationSuggestion[]
  educational_notes?: string[]
  explanation?: string
  fixes?: FixStep[]
  optimized_code?: string
}

interface AnalysisPanelProps {
  analysis: AnalysisResult | null
  loading: boolean
}

const AnalysisPanel = ({ analysis, loading }: AnalysisPanelProps) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary-500 mx-auto mb-4" size={48} />
          <p className="text-slate-500">Analyzing your code...</p>
        </div>
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-slate-500">
          <Code2Icon className="mx-auto mb-4 text-slate-400" size={64} />
          <p className="text-lg text-slate-600">Write some Verilog code and click "Analyze" to get started</p>
          <p className="text-sm mt-2">Get real-time error detection, optimization tips, and educational guidance</p>
        </div>
      </div>
    )
  }

  if (!analysis.success) {
    return (
      <div className="p-6">
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="text-rose-500 flex-shrink-0 mt-1" size={20} />
            <div>
              <h3 className="font-semibold text-rose-600 mb-1">Analysis Failed</h3>
              <p className="text-slate-600 text-sm">{analysis.error || 'An error occurred during analysis'}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6 text-slate-700">
      {/* Quality Score */}
      {analysis.code_quality_score !== undefined && (
        <div className="bg-gradient-to-r from-primary-50 via-sky-50 to-indigo-50 border border-primary-100 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900 mb-1">Code Quality Score</h3>
              <p className="text-sm text-slate-500">Overall assessment of your code</p>
            </div>
            <div className="text-4xl font-bold text-primary-600">
              {analysis.code_quality_score}
              <span className="text-xl text-slate-400">/100</span>
            </div>
          </div>
          <div className="mt-3 bg-slate-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-primary-500 to-indigo-500 h-full transition-all duration-500"
              style={{ maxWidth: '100%', width: `${analysis.code_quality_score}%` }}
            />
          </div>
        </div>
      )}

      {/* Syntax Errors */}
      {analysis.syntax_errors && analysis.syntax_errors.length > 0 && (
        <div>
          <h3 className="font-semibold text-rose-600 mb-3 flex items-center gap-2">
            <AlertCircle size={20} />
            Syntax Errors ({analysis.syntax_errors.length})
          </h3>
          <div className="space-y-2">
            {analysis.syntax_errors.map((error, index) => (
              <div key={index} className="bg-rose-50 border border-rose-200 rounded-lg p-3">
                <div className="flex items-start gap-2 text-slate-700">
                  <AlertCircle className="text-rose-500 flex-shrink-0 mt-0.5" size={16} />
                  <div className="flex-1">
                    <p className="text-slate-800 font-medium">{error.message}</p>
                    {error.line && (
                      <p className="text-sm text-slate-500 mt-1">Line {error.line}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Warnings */}
      {analysis.warnings && analysis.warnings.length > 0 && (
        <div>
          <h3 className="font-semibold text-amber-600 mb-3 flex items-center gap-2">
            <Info size={20} />
            Warnings ({analysis.warnings.length})
          </h3>
          <div className="space-y-2">
            {analysis.warnings.map((warning, index) => (
              <div key={index} className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <div className="flex items-start gap-2 text-slate-700">
                  <Info className="text-amber-500 flex-shrink-0 mt-0.5" size={16} />
                  <div className="flex-1">
                    <p className="text-slate-800 font-medium">{warning.message}</p>
                    {warning.line && (
                      <p className="text-sm text-slate-500 mt-1">Line {warning.line}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Suggestions */}
      {analysis.suggestions && analysis.suggestions.length > 0 && (
        <div>
          <h3 className="font-semibold text-sky-600 mb-3 flex items-center gap-2">
            <Lightbulb size={20} />
            AI Suggestions ({analysis.suggestions.length})
          </h3>
          <div className="space-y-3">
            {analysis.suggestions.map((suggestion, index) => (
              <div key={index} className="bg-sky-50 border border-sky-200 rounded-lg p-4">
                <h4 className="text-slate-900 font-semibold mb-2">{suggestion.title}</h4>
                <p className="text-slate-600 text-sm mb-3">{suggestion.description}</p>
                {suggestion.educational_context && (
                  <div className="bg-white rounded p-3 border-l-4 border-primary-400">
                    <p className="text-sm text-slate-600 flex items-start gap-2">
                      <BookOpen size={16} className="flex-shrink-0 mt-0.5 text-primary-500" />
                      <span>{suggestion.educational_context}</span>
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Optimizations */}
      {analysis.optimizations && analysis.optimizations.length > 0 && (
        <div>
          <h3 className="font-semibold text-indigo-600 mb-3 flex items-center gap-2">
            <Zap size={20} />
            Optimization Opportunities ({analysis.optimizations.length})
          </h3>
          <div className="space-y-3">
            {analysis.optimizations.map((opt, index) => (
              <div key={index} className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <h4 className="text-slate-900 font-semibold mb-2">{opt.optimization || opt.title}</h4>
                <p className="text-slate-600 text-sm mb-2">{opt.benefit || opt.description}</p>
                {opt.explanation && (
                  <p className="text-slate-500 text-sm italic">{opt.explanation}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Educational Notes */}
      {analysis.educational_notes && analysis.educational_notes.length > 0 && (
        <div>
          <h3 className="font-semibold text-emerald-600 mb-3 flex items-center gap-2">
            <BookOpen size={20} />
            Learning Points
          </h3>
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
            <ul className="space-y-2">
              {analysis.educational_notes.map((note, index) => (
                <li key={index} className="flex items-start gap-2 text-slate-600 text-sm">
                  <CheckCircle size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Debug Information */}
      {analysis.explanation && (
        <div>
          <h3 className="font-semibold text-slate-900 mb-3">Debugging Assistance</h3>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <p className="text-slate-600 text-sm mb-4">{analysis.explanation}</p>
            
            {analysis.fixes && analysis.fixes.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-semibold text-primary-600 text-sm">Step-by-Step Fixes:</h4>
                {analysis.fixes.map((fix, index) => (
                  <div key={index} className="bg-white rounded-xl border border-slate-200 p-3">
                    <p className="text-slate-800 font-medium mb-1">Step {index + 1}: {fix.step}</p>
                    <p className="text-slate-600 text-sm">{fix.explanation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Optimized Code */}
      {analysis.optimized_code && (
        <div>
          <h3 className="font-semibold text-slate-900 mb-3">Optimized Code</h3>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <pre className="text-sm text-slate-700 overflow-x-auto">
              <code>{analysis.optimized_code}</code>
            </pre>
          </div>
        </div>
      )}

      {/* No Issues Found */}
      {(!analysis.syntax_errors || analysis.syntax_errors.length === 0) &&
       (!analysis.warnings || analysis.warnings.length === 0) &&
       (!analysis.suggestions || analysis.suggestions.length === 0) &&
       (!analysis.explanation) && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 text-center">
          <CheckCircle className="text-emerald-500 mx-auto mb-3" size={48} />
          <h3 className="font-semibold text-emerald-600 mb-2">Great Job!</h3>
          <p className="text-slate-600">No major issues found in your code.</p>
        </div>
      )}
    </div>
  )
}

// Placeholder icon component
const Code2Icon = ({ size, className }: { size: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <polyline points="16 18 22 12 16 6"></polyline>
    <polyline points="8 6 2 12 8 18"></polyline>
  </svg>
)

export default AnalysisPanel
