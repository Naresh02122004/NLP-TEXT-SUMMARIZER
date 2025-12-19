
import React, { useState, useCallback } from 'react';
import { 
  FileText, 
  History, 
  Settings, 
  Zap, 
  Trash2, 
  Copy, 
  Check, 
  Download,
  Share2,
  ChevronRight,
  Info,
  Layers,
  BarChart2
} from 'lucide-react';
import { 
  SummaryLength, 
  SummaryFormat, 
  SummaryTone, 
  SummaryResult, 
  SummaryOptions 
} from './types';
import { summarizeText } from './services/geminiService';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [history, setHistory] = useState<SummaryResult[]>([]);
  const [currentResult, setCurrentResult] = useState<SummaryResult | null>(null);
  const [options, setOptions] = useState<SummaryOptions>({
    length: SummaryLength.MEDIUM,
    format: SummaryFormat.PARAGRAPH,
    tone: SummaryTone.PROFESSIONAL,
  });
  const [copied, setCopied] = useState(false);

  const handleSummarize = async () => {
    if (!inputText.trim() || isProcessing) return;

    try {
      setIsProcessing(true);
      const result = await summarizeText(inputText, options);
      setCurrentResult(result);
      setHistory(prev => [result, ...prev]);
    } catch (error) {
      console.error("Summarization failed:", error);
      alert("Something went wrong. Please check your text and try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = () => {
    if (currentResult) {
      navigator.clipboard.writeText(currentResult.summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const clearInput = () => {
    setInputText('');
    setCurrentResult(null);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f1f5f9]">
      {/* Sidebar for History (Desktop) */}
      <aside className="w-full md:w-80 bg-white border-r border-slate-200 hidden md:flex flex-col h-screen sticky top-0 overflow-y-auto">
        <div className="p-6 border-b border-slate-100 flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Zap className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">LuminaScribe</h1>
        </div>
        
        <div className="p-4 flex-1">
          <div className="flex items-center justify-between mb-4 px-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Recent Activity</span>
            <History className="w-4 h-4 text-slate-400" />
          </div>
          
          <div className="space-y-3">
            {history.length === 0 ? (
              <div className="text-center py-10 px-4">
                <p className="text-sm text-slate-400">No recent summaries</p>
              </div>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentResult(item)}
                  className={`w-full text-left p-3 rounded-xl transition-all border ${
                    currentResult?.id === item.id 
                      ? 'bg-indigo-50 border-indigo-100' 
                      : 'hover:bg-slate-50 border-transparent'
                  }`}
                >
                  <p className="text-sm font-medium text-slate-700 truncate">{item.originalText.substring(0, 40)}...</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-slate-400">{new Date(item.timestamp).toLocaleTimeString()}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500">{item.wordCountSummary} words</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="p-4 border-t border-slate-100">
          <button className="flex items-center gap-3 w-full p-3 text-sm text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Header Mobile Only */}
          <div className="flex md:hidden items-center gap-3 mb-6">
             <div className="bg-indigo-600 p-2 rounded-lg">
              <Zap className="text-white w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">LuminaScribe</h1>
          </div>

          {/* Configuration Grid */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex flex-wrap gap-6 items-end">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-500" />
                  Summarization Style
                </label>
                <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1 rounded-xl">
                  {Object.values(SummaryLength).map((l) => (
                    <button
                      key={l}
                      onClick={() => setOptions({ ...options, length: l })}
                      className={`py-2 px-3 rounded-lg text-xs font-medium capitalize transition-all ${
                        options.length === l ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-500" />
                  Output Format
                </label>
                <select
                  value={options.format}
                  onChange={(e) => setOptions({ ...options, format: e.target.value as SummaryFormat })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                >
                  <option value={SummaryFormat.PARAGRAPH}>Natural Paragraph</option>
                  <option value={SummaryFormat.BULLET_POINTS}>Key Bullet Points</option>
                  <option value={SummaryFormat.EXECUTIVE}>Executive Summary</option>
                </select>
              </div>

              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-indigo-500" />
                  Desired Tone
                </label>
                <select
                  value={options.tone}
                  onChange={(e) => setOptions({ ...options, tone: e.target.value as SummaryTone })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                >
                  <option value={SummaryTone.PROFESSIONAL}>Professional</option>
                  <option value={SummaryTone.ACADEMIC}>Academic</option>
                  <option value={SummaryTone.CASUAL}>Casual</option>
                  <option value={SummaryTone.CONCISE}>Ultra Concise</option>
                </select>
              </div>
            </div>
          </div>

          {/* Input Area */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
            <div className="relative bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste your article, document text, or notes here for immediate analysis..."
                className="w-full min-h-[300px] p-6 text-slate-700 placeholder:text-slate-400 resize-none focus:outline-none text-lg leading-relaxed"
              />
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-xs text-slate-400 font-medium">{inputText.length} characters</span>
                  {inputText.length > 0 && (
                    <button 
                      onClick={clearInput}
                      className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear
                    </button>
                  )}
                </div>
                <button
                  onClick={handleSummarize}
                  disabled={!inputText.trim() || isProcessing}
                  className={`flex items-center gap-2 px-8 py-3 rounded-xl font-semibold text-white transition-all shadow-lg ${
                    !inputText.trim() || isProcessing 
                      ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                      : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95 shadow-indigo-200'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5" />
                      <span>Summarize Now</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Results Area */}
          {currentResult && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
              <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Check className="text-emerald-500 w-5 h-5" />
                    <span className="text-sm font-bold text-slate-800 uppercase tracking-tight">Summary Result</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={handleCopy}
                      className="p-2 hover:bg-white rounded-lg transition-colors group relative"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-400" />}
                      <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">Copy</span>
                    </button>
                    <button className="p-2 hover:bg-white rounded-lg transition-colors group relative">
                      <Download className="w-4 h-4 text-slate-400" />
                      <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">Export</span>
                    </button>
                    <button className="p-2 hover:bg-white rounded-lg transition-colors group relative">
                      <Share2 className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                </div>
                <div className="p-8">
                  {/* Stats Ribbon */}
                  <div className="flex flex-wrap gap-4 mb-8">
                    <div className="flex-1 bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col gap-1">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Reduction</span>
                      <span className="text-2xl font-bold text-indigo-600">
                        {Math.max(0, Math.round((1 - currentResult.wordCountSummary / currentResult.wordCountOriginal) * 100))}%
                      </span>
                    </div>
                    <div className="flex-1 bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col gap-1">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Sentiment</span>
                      <span className="text-xl font-bold text-slate-800">{currentResult.sentiment}</span>
                    </div>
                    <div className="flex-1 bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col gap-1">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Word Count</span>
                      <span className="text-xl font-bold text-slate-800">{currentResult.wordCountSummary} <span className="text-xs font-normal text-slate-400">/ {currentResult.wordCountOriginal}</span></span>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <section>
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        The Core Insight
                        <div className="h-px flex-1 bg-slate-100"></div>
                      </h3>
                      <p className="text-xl text-slate-800 leading-relaxed font-light">
                        {currentResult.summary}
                      </p>
                    </section>

                    <section>
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        Key Takeaways
                        <div className="h-px flex-1 bg-slate-100"></div>
                      </h3>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {currentResult.keyPoints.map((point, i) => (
                          <li key={i} className="flex gap-3 bg-indigo-50/30 p-4 rounded-xl border border-indigo-100/50">
                            <div className="mt-1 w-5 h-5 bg-indigo-100 rounded-full flex items-center justify-center shrink-0">
                              <span className="text-indigo-600 text-[10px] font-bold">{i + 1}</span>
                            </div>
                            <span className="text-sm text-slate-700 leading-normal">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </div>
                </div>
              </div>

              {/* Tips / Feedback */}
              <div className="bg-indigo-600 rounded-2xl p-8 text-white flex flex-col md:flex-row items-center gap-6">
                <div className="bg-white/10 p-4 rounded-2xl">
                  <Info className="w-8 h-8" />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h4 className="text-lg font-bold mb-1">Satisfied with this analysis?</h4>
                  <p className="text-indigo-100 text-sm">Our AI continuously learns from your preferences to deliver better context and accuracy.</p>
                </div>
                <button className="px-6 py-3 bg-white text-indigo-600 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-colors">
                  Submit Feedback
                </button>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!currentResult && !isProcessing && (
            <div className="py-20 flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-24 h-24 bg-white rounded-3xl shadow-lg border border-slate-200 flex items-center justify-center">
                <FileText className="w-10 h-10 text-slate-300" />
              </div>
              <div className="max-w-md">
                <h3 className="text-xl font-bold text-slate-800 mb-2">Ready to distill knowledge?</h3>
                <p className="text-slate-500">Paste your content above to extract the essence using high-fidelity natural language processing.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="px-4 py-2 bg-slate-200 rounded-full text-xs font-semibold text-slate-500">Fast</div>
                <div className="px-4 py-2 bg-slate-200 rounded-full text-xs font-semibold text-slate-500">Accurate</div>
                <div className="px-4 py-2 bg-slate-200 rounded-full text-xs font-semibold text-slate-500">Intelligent</div>
              </div>
            </div>
          )}

        </div>
      </main>
      
      {/* Mobile Footer (CTA style) */}
      <footer className="md:hidden bg-white border-t border-slate-200 p-4 sticky bottom-0 flex justify-between items-center z-10">
        <button onClick={() => alert('Feature coming soon!')} className="p-3 text-slate-400">
          <History className="w-6 h-6" />
        </button>
        <button 
          onClick={handleSummarize}
          disabled={!inputText.trim() || isProcessing}
          className="flex-1 mx-4 bg-indigo-600 text-white font-bold py-3 rounded-xl shadow-lg active:scale-95 transition-all disabled:opacity-50"
        >
          {isProcessing ? 'Thinking...' : 'Summarize'}
        </button>
        <button onClick={() => alert('Feature coming soon!')} className="p-3 text-slate-400">
          <Settings className="w-6 h-6" />
        </button>
      </footer>
    </div>
  );
};

export default App;
