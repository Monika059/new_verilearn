import { useState, useRef, ChangeEvent, KeyboardEvent, useEffect } from 'react';
import {
  Send,
  Plus,
  Image as ImageIcon,
  File as FileIcon,
  Camera,
  Minimize2,
  Maximize2,
  Wand2,
  LineChart,
  Activity,
  GraduationCap,
} from 'lucide-react';
import axios from 'axios';
import styles from './AIChatBar.module.css';
import { analyzeCode, explainSimulationOutput, generateVerilog, getLearningPath } from '../utils/api';
import type { NormalizedWaveformData } from './WaveformViewer';

interface AIChatBarProps {
  code: string;
  waveform?: NormalizedWaveformData | null;
  analysis?: any;
  onWaveformUpdate?: (payload: WaveformPayload | null) => void;
  onCodeReplace?: (code: string, testbench?: string) => void;
  onAnalysisUpdate?: (analysis: any) => void;
}

export interface WaveformPayload {
  waveform_data?: any[];
  signals?: Array<Record<string, unknown>>;
  waveform_url?: string;
  simulation_log?: string;
  simulation_error?: string;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export default function AIChatBar({
  code,
  waveform,
  analysis,
  onWaveformUpdate,
  onCodeReplace,
  onAnalysisUpdate,
}: AIChatBarProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [position, setPosition] = useState(() => ({ top: 120, left: 120 }));
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [specDraft, setSpecDraft] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [composerError, setComposerError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !chatRef.current) return;
    const rect = chatRef.current.getBoundingClientRect();
    setPosition({
      top: clamp(window.innerHeight - rect.height - 24, 16, window.innerHeight - rect.height - 16),
      left: clamp(window.innerWidth - rect.width - 24, 16, window.innerWidth - rect.width - 16),
    });
  }, []);

  useEffect(() => {
    if (!chatRef.current) return;
    chatRef.current.style.setProperty('--chat-top', `${position.top}px`);
    chatRef.current.style.setProperty('--chat-left', `${position.left}px`);
  }, [position]);

  useEffect(() => {
    if (isMinimized) {
      setIsMenuOpen(false);
      setIsComposerOpen(false);
    }
  }, [isMinimized]);

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (event: PointerEvent) => {
      if (!chatRef.current) return;
      const rect = chatRef.current.getBoundingClientRect();
      const newLeft = clamp(event.clientX - dragOffsetRef.current.x, 16, window.innerWidth - rect.width - 16);
      const newTop = clamp(event.clientY - dragOffsetRef.current.y, 16, window.innerHeight - rect.height - 16);
      setPosition({ top: newTop, left: newLeft });
    };

    const handlePointerUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging]);

  const appendMessage = (text: string, sender: 'user' | 'ai' = 'ai') => {
    if (!text) return;
    const message: Message = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      sender,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, message]);
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    try {
      const response = await axios.post('/api/chat', { message: input });
      const text = response.data?.response?.trim() || 'I did not receive a reply from the assistant. Please try again in a moment.';

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text,
        sender: 'ai',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      appendMessage('I could not reach the AI service. Check the backend server and API key configuration.');
    }
  };
  

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const userMessage: Message = {
      id: `${Date.now()}-upload`,
      text: `Uploaded file: ${file.name}`,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const {url, analysis, waveform_data, signals, waveform_url, simulation_log, simulation_error} = response.data || {};
      onWaveformUpdate?.({
        waveform_data,
        signals,
        waveform_url,
        simulation_log,
        simulation_error,
      });
      const summary = analysis
        ? analysis
        : url
          ? `I received ${file.name}. You can download it anytime from ${url}`
          : `${file.name} uploaded successfully.`;

      appendMessage(summary);
    } catch (error) {
      console.error('Error uploading file:', error);
      appendMessage(`I couldn't upload ${file.name}. Please try again.`);
    } finally {
      e.target.value = '';
    }
  };

  const handleQuickAnalyze = async () => {
    setIsMenuOpen(false);
    if (!code?.trim()) {
      appendMessage('Open a Verilog file and try again so I can analyze it.');
      return;
    }

    setActionLoading('analysis');
    try {
      const result = await analyzeCode(code);
      onAnalysisUpdate?.(result);

      if (
        result.waveform_data ||
        result.waveform_url ||
        result.simulation_log ||
        result.simulation_error ||
        result.signals
      ) {
        onWaveformUpdate?.({
          waveform_data: result.waveform_data,
          signals: result.signals,
          waveform_url: result.waveform_url,
          simulation_log: result.simulation_log,
          simulation_error: result.simulation_error,
        });
      }

      const summaryParts: string[] = [];
      if (typeof result.code_quality_score === 'number') {
        summaryParts.push(`Code quality score: ${result.code_quality_score}/100.`);
      }
      const syntaxCount = Array.isArray(result.syntax_errors) ? result.syntax_errors.length : 0;
      if (syntaxCount > 0) {
        summaryParts.push(`Syntax issues flagged: ${syntaxCount}.`);
      }
      const topSuggestion = Array.isArray(result.suggestions) && result.suggestions.length > 0 ? result.suggestions[0] : null;
      if (topSuggestion) {
        summaryParts.push(
          `Top suggestion: ${topSuggestion.title ?? topSuggestion.description ?? 'Review recommended improvements.'}`
        );
      }
      if (!summaryParts.length) {
        summaryParts.push('Analysis complete. No major issues spotted.');
      }

      appendMessage(summaryParts.join('\n'));
    } catch (error) {
      console.error('Quick analysis failed:', error);
      appendMessage('I could not analyze the code right now. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleExplainWaveform = async () => {
    setIsMenuOpen(false);
    const hasWaveform = Boolean(
      waveform &&
        ((waveform.waveform_data && waveform.waveform_data.length > 0) || waveform.simulation_log || waveform.waveform_url)
    );

    if (!hasWaveform) {
      appendMessage('Run a simulation first so I can explain the waveform.');
      return;
    }

    setActionLoading('waveform');
    try {
      const summaryPayload = {
        waveform_data: waveform?.waveform_data ?? [],
        signals: waveform?.signals ?? [],
        simulation_log: waveform?.simulation_log,
        waveform_url: waveform?.waveform_url,
        success: waveform?.success,
        error: waveform?.error,
      };

      const explanation = await explainSimulationOutput(code, summaryPayload);
      const parts: string[] = [];
      if (explanation.summary) {
        parts.push(`Summary: ${explanation.summary}`);
      }
      if (Array.isArray(explanation.potential_issues) && explanation.potential_issues.length > 0) {
        parts.push(
          `Potential issues:\n${explanation.potential_issues
            .slice(0, 3)
            .map((item: string) => `• ${item}`)
            .join('\n')}`
        );
      }
      if (Array.isArray(explanation.recommendations) && explanation.recommendations.length > 0) {
        parts.push(
          `Recommendations:\n${explanation.recommendations
            .slice(0, 3)
            .map((item: string) => `• ${item}`)
            .join('\n')}`
        );
      }
      if (Array.isArray(explanation.study_tips) && explanation.study_tips.length > 0) {
        parts.push(
          `Study tips:\n${explanation.study_tips
            .slice(0, 3)
            .map((item: string) => `• ${item}`)
            .join('\n')}`
        );
      }

      appendMessage(parts.length ? parts.join('\n\n') : 'Waveform review complete. No major issues spotted.');
    } catch (error) {
      console.error('Explain waveform failed:', error);
      appendMessage('I could not explain the waveform right now. Please re-run the simulation and try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleLearningPath = async () => {
    setIsMenuOpen(false);
    setActionLoading('learning');
    try {
      const payload = {
        analysis: analysis ?? {},
        waveform: waveform ?? {},
        code_length: code?.length ?? 0,
      };
      const roadmap = await getLearningPath(payload);
      const segments: string[] = [];
      if (roadmap.stage) {
        segments.push(`Stage: ${roadmap.stage}`);
      }
      if (roadmap.overview) {
        segments.push(roadmap.overview);
      }
      if (Array.isArray(roadmap.milestones) && roadmap.milestones.length > 0) {
        segments.push(
          `Milestones:\n${roadmap.milestones
            .slice(0, 3)
            .map((item: string) => `• ${item}`)
            .join('\n')}`
        );
      }
      if (Array.isArray(roadmap.practice_projects) && roadmap.practice_projects.length > 0) {
        segments.push(
          `Projects to try:\n${roadmap.practice_projects
            .slice(0, 2)
            .map((item: string) => `• ${item}`)
            .join('\n')}`
        );
      }
      if (Array.isArray(roadmap.resources) && roadmap.resources.length > 0) {
        segments.push(
          `Resources:\n${roadmap.resources
            .slice(0, 3)
            .map((item: string) => `• ${item}`)
            .join('\n')}`
        );
      }

      appendMessage(
        segments.length
          ? segments.join('\n\n')
          : 'I recommend reinforcing your fundamentals and scheduling regular simulation practice sessions.'
      );
    } catch (error) {
      console.error('Learning path failed:', error);
      appendMessage('I could not generate a learning path right now. Please try again later.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleComposer = () => {
    setIsMenuOpen(false);
    setComposerError(null);
    setIsComposerOpen((prev) => !prev);
  };

  const handleGenerateFromSpec = async () => {
    if (!specDraft.trim()) {
      setComposerError('Give me a short description of the module you want.');
      return;
    }

    setComposerError(null);
    setActionLoading('generate');
    try {
      const result = await generateVerilog(specDraft.trim());
      if (result?.success === false) {
        throw new Error(result.error || 'Generation failed');
      }

      const moduleCode: string = result?.module_code ?? '';
      const testbenchCode: string | undefined = result?.testbench_code || undefined;
      const explanation: string = result?.explanation ?? '';
      const notes: string[] = Array.isArray(result?.notes) ? result.notes : [];

      if (!moduleCode) {
        appendMessage('I could not produce Verilog code. Please refine your request and try again.');
        return;
      }

      onCodeReplace?.(moduleCode, testbenchCode);

      const messageSegments: string[] = ['I drafted Verilog code based on your description. The editor has been updated.'];
      if (explanation) {
        messageSegments.push(`Explanation: ${explanation}`);
      }
      if (notes.length) {
        messageSegments.push(
          `Study notes:\n${notes
            .slice(0, 3)
            .map((item: string) => `• ${item}`)
            .join('\n')}`
        );
      }

      appendMessage(messageSegments.join('\n\n'));
      setSpecDraft('');
      setComposerError(null);
      setIsComposerOpen(false);
    } catch (error) {
      console.error('Natural language generation failed:', error);
      appendMessage('I ran into an issue generating the module. Please try again later.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleScreenshot = async () => {
    try {
      // This requires the Web Screen Capture API
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'window' },
        audio: false,
      } as MediaStreamConstraints);
      
      const track = stream.getVideoTracks()[0];
      const imageCapture = new (window as any).ImageCapture(track);
      const bitmap = await imageCapture.grabFrame();
      
      // Convert bitmap to blob
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(bitmap, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            // Handle the screenshot blob
            console.log('Screenshot taken:', blob);
            // You can upload this to your backend
          }
        }, 'image/png');
      }
      
      // Stop all tracks in the stream
      track.stop();
    } catch (error) {
      console.error('Error taking screenshot:', error);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType !== 'touch') return;
    if (!chatRef.current) return;
    event.preventDefault();
    const rect = chatRef.current.getBoundingClientRect();
    dragOffsetRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
    setIsDragging(true);
  };

  const handleToggleMinimize = () => {
    setIsMinimized(prev => !prev);
  };

  const containerClassNames = [
    styles.chatContainer,
    isMinimized ? styles.chatContainerMinimized : '',
    isDragging ? styles.chatContainerDragging : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={chatRef}
      className={containerClassNames}
    >
      <div
        className={styles.chatHeader}
        onPointerDown={handlePointerDown}
      >
        <h3>AI Assistant</h3>
        <div className={styles.headerButtons}>
          <button
            type="button"
            className={styles.headerButton}
            onClick={handleToggleMinimize}
            onPointerDown={(event) => event.stopPropagation()}
            aria-label={isMinimized ? 'Expand chat' : 'Minimize chat'}
            title={isMinimized ? 'Expand chat' : 'Minimize chat'}
          >
            {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className={styles.quickActions}>
            <button
              type="button"
              className={styles.quickActionButton}
              onClick={handleQuickAnalyze}
              disabled={(actionLoading !== null && actionLoading !== 'analysis') || !code?.trim()}
            >
              <LineChart size={14} />
              <span>{actionLoading === 'analysis' ? 'Analyzing…' : 'Analyze code'}</span>
            </button>
            <button
              type="button"
              className={styles.quickActionButton}
              onClick={handleExplainWaveform}
              disabled={(actionLoading !== null && actionLoading !== 'waveform') || !waveform}
            >
              <Activity size={14} />
              <span>{actionLoading === 'waveform' ? 'Explaining…' : 'Explain waveform'}</span>
            </button>
            <button
              type="button"
              className={styles.quickActionButton}
              onClick={handleLearningPath}
              disabled={actionLoading !== null && actionLoading !== 'learning'}
            >
              <GraduationCap size={14} />
              <span>{actionLoading === 'learning' ? 'Planning…' : 'Learning path'}</span>
            </button>
            <button
              type="button"
              className={styles.quickActionButton}
              onClick={handleToggleComposer}
              disabled={actionLoading !== null && actionLoading !== 'generate'}
            >
              <Wand2 size={14} />
              <span>{isComposerOpen ? 'Close generator' : 'Generate Verilog'}</span>
            </button>
          </div>

          {isComposerOpen && (
            <div className={styles.composerPanel}>
              <textarea
                className={styles.composerTextarea}
                value={specDraft}
                onChange={(event) => setSpecDraft(event.target.value)}
                placeholder="Describe the module you want (e.g., '4-bit synchronous counter with enable and async reset')."
              />
              {composerError && <p className={styles.composerError}>{composerError}</p>}
              <div className={styles.composerActions}>
                <button
                  type="button"
                  className={`${styles.composerButton} ${styles.composerButtonSecondary}`}
                  onClick={() => {
                    setSpecDraft('');
                    setComposerError(null);
                    setIsComposerOpen(false);
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={`${styles.composerButton} ${styles.composerButtonPrimary}`}
                  onClick={handleGenerateFromSpec}
                  disabled={actionLoading === 'generate'}
                >
                  {actionLoading === 'generate' ? 'Generating…' : 'Generate code'}
                </button>
              </div>
            </div>
          )}

          <div className={styles.messagesContainer}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`${styles.message} ${msg.sender === 'user' ? styles.messageUser : styles.messageAI}`}
              >
                <div className={styles.messageBubble}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.inputArea}>
            <div className={styles.inputWrapper}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything..."
                className={styles.inputField}
                aria-label="Type your message"
                onKeyDown={handleKeyDown}
              />
              <button
                type="button"
                onClick={handleSendMessage}
                className={styles.sendButton}
                aria-label="Send message"
                title="Send message"
              >
                <Send size={18} />
              </button>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className={styles.menuButton}
                aria-label="Open menu"
                aria-expanded={isMenuOpen ? 'true' : 'false'}
                title="Open menu"
                onPointerDown={(event) => event.stopPropagation()}
              >
                <Plus size={20} />
              </button>

              {isMenuOpen && (
                <div className={styles.menu}>
                  <button
                    type="button"
                    onClick={() => {
                      imageInputRef.current?.click();
                      setIsMenuOpen(false);
                    }}
                    className={styles.menuItem}
                  >
                    <ImageIcon size={16} />
                    <span>Upload Image</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      fileInputRef.current?.click();
                      setIsMenuOpen(false);
                    }}
                    className={styles.menuItem}
                  >
                    <FileIcon size={16} />
                    <span>Upload File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleScreenshot();
                      setIsMenuOpen(false);
                    }}
                    className={styles.menuItem}
                  >
                    <Camera size={16} />
                    <span>Take Screenshot</span>
                  </button>
                </div>
              )}

              <input
                type="file"
                ref={fileInputRef}
                className={styles.hiddenInput}
                onChange={handleFileUpload}
                id="file-upload"
                aria-label="Upload file"
              />
              <input
                type="file"
                ref={imageInputRef}
                accept="image/*"
                className={styles.hiddenInput}
                onChange={handleFileUpload}
                id="image-upload"
                aria-label="Upload image"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
