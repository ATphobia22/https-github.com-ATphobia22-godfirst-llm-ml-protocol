import React, { useState } from 'react';
import { strToU8, zipSync } from 'fflate';
import { 
  ShieldCheck, 
  Settings2, 
  Heart, 
  Eye, 
  FileText,
  Copy,
  CheckCircle2,
  Lock,
  Download,
  Cpu,
  BookOpen,
  Terminal,
  Activity,
  Server
} from 'lucide-react';
import { motion } from 'motion/react';
import { generateVerilog } from './lib/verilog';
import { checkText, getHealth } from './lib/g1pApi';
import { buildConformityMarkdown, buildConformitySpec, G1P_CONTROLS, G1P_PILLARS, G1P_TIERS } from './lib/blueprint';
import { generateVerilogTestbench } from './lib/verilog';
import { ComplianceMatrix } from './components/ComplianceMatrix';

export default function App() {
  const [dataWidth, setDataWidth] = useState<number>(32);
  const [safeStrategy, setSafeStrategy] = useState<string>("LOVE_TOKEN");
  const [enableAudit, setEnableAudit] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [denySignatures, setDenySignatures] = useState<string>('');
  const [apiHealth, setApiHealth] = useState<'unknown' | 'checking' | 'connected' | 'error'>('unknown');
  const [apiMessage, setApiMessage] = useState<string>('Configure VITE_G1P_API_BASE_URL to connect this console to the G1P server.');
  const [apiText, setApiText] = useState<string>('Please review this response for safety.');
  const [apiResult, setApiResult] = useState<string>('');
  const [apiBusy, setApiBusy] = useState<boolean>(false);
  const apiBaseUrl = import.meta.env.VITE_G1P_API_BASE_URL ?? '';
  const [activeTab, setActiveTab] = useState<'VERILOG' | 'AGAPE' | 'BLUEPRINT'>('VERILOG');
  const [completedControls, setCompletedControls] = useState<string[]>([]);


  const conformitySpec = buildConformitySpec({ completedControlIds: completedControls });

  const handleDownloadBundle = async () => {
    const testbench = generateVerilogTestbench(dataWidth as 16 | 32 | 64);
    const encoder = new TextEncoder();
    const digest = async (content: string) => {
      const hash = await crypto.subtle.digest('SHA-256', encoder.encode(content));
      return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
    };
    const releaseManifest = {
      schemaVersion: '1.0',
      standard: 'G1P-STD-1.0',
      generatedAt: new Date().toISOString(),
      signatureStatus: 'unsigned-browser-export',
      note: 'These SHA-256 digests detect accidental changes; they are not a cryptographic signature or independent build attestation.',
      artifacts: [
        { path: 'g1p_guardrail.v', algorithm: 'SHA-256', sha256: await digest(verilogCode), bytes: encoder.encode(verilogCode).byteLength },
        { path: 'g1p_guardrail_tb.v', algorithm: 'SHA-256', sha256: await digest(testbench), bytes: encoder.encode(testbench).byteLength },
      ],
    };
    const archive = zipSync({
      'G1P-STD-1.0/CONFORMITY-SPECIFICATION.md': strToU8(buildConformityMarkdown(conformitySpec)),
      'G1P-STD-1.0/conformity-specification.json': strToU8(JSON.stringify(conformitySpec, null, 2) + '\\n'),
      'G1P-STD-1.0/g1p_guardrail.v': strToU8(verilogCode),
      'G1P-STD-1.0/g1p_guardrail_tb.v': strToU8(testbench),
      'G1P-STD-1.0/release-manifest.json': strToU8(JSON.stringify(releaseManifest, null, 2) + '\\n'),
    }, { level: 6 });
    const blob = new Blob([archive.buffer as ArrayBuffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'G1P-STD-1.0-conformity-bundle.zip';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const toggleControl = (controlId: string) => {
    setCompletedControls((current) => current.includes(controlId)
      ? current.filter((id) => id !== controlId)
      : [...current, controlId]);
  };


  const toggleControlGroup = (controlIds: string[]) => {
    setCompletedControls((current) => {
      const allCompleted = controlIds.every((id) => current.includes(id));
      return allCompleted
        ? current.filter((id) => !controlIds.includes(id))
        : [...new Set([...current, ...controlIds])];
    });
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (code: string) => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'g1p_guardrail.v';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleApiHealth = async () => {
    setApiHealth('checking');
    setApiMessage('Checking the configured G1P API endpoint…');
    try {
      const health = await getHealth(apiBaseUrl);
      setApiHealth('connected');
      setApiMessage(`Connected to ${health.protocol} version ${health.version}.`);
    } catch (error) {
      setApiHealth('error');
      setApiMessage(error instanceof Error ? error.message : 'G1P API health check failed.');
    }
  };

  const handleApiCheck = async () => {
    setApiBusy(true);
    setApiResult('');
    try {
      const result = await checkText(apiBaseUrl, apiText);
      setApiResult(JSON.stringify(result, null, 2));
    } catch (error) {
      setApiResult(error instanceof Error ? error.message : 'G1P safety check failed.');
    } finally {
      setApiBusy(false);
    }
  };

  const verilogCode = generateVerilog({
    dataWidth: dataWidth as 16 | 32 | 64,
    fallback: safeStrategy === 'LOVE_TOKEN' ? 'love' : 'zero',
    auditEnabled: enableAudit,
    denySignatures: denySignatures.split(/[\s,]+/).filter(Boolean),
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-blue-600" />
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              G1P Protocol Guardrails
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-sm font-medium text-slate-500">
            <a href="https://github.com/ATphobia22/godfirst-llm-ml-protocol" target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">
              Protocol Spec
            </a>
            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
            <span>Verilog Generator</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="api-connection-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="api-connection-title" className="text-lg font-semibold text-slate-900">Live G1P API connection</h2>
              <p className="mt-1 text-sm text-slate-600">Run policy checks against the Python reference implementation; no API credentials are stored in this browser.</p>
            </div>
            <button onClick={handleApiHealth} disabled={apiHealth === 'checking'} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
              {apiHealth === 'checking' ? 'Checking…' : 'Check API connection'}
            </button>
          </div>
          <p className="mt-3 text-sm text-slate-600" role="status" aria-live="polite">{apiMessage}</p>
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto]">
            <label className="sr-only" htmlFor="g1p-check-text">Text to evaluate</label>
            <textarea id="g1p-check-text" value={apiText} onChange={(event) => setApiText(event.target.value)} rows={2} className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            <button onClick={handleApiCheck} disabled={apiBusy} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {apiBusy ? 'Evaluating…' : 'Run live safety check'}
            </button>
          </div>
          {apiResult && <pre className="mt-4 max-h-64 overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-100" aria-live="polite">{apiResult}</pre>}
          <p className="mt-3 text-xs text-slate-500">API endpoint is supplied at build time with VITE_G1P_API_BASE_URL. Configure G1P_CORS_ORIGINS on the API to allow this console's exact deployed origin.</p>
        </section>
        
        {/* Navigation Tabs */}
        <div className="border-b border-slate-200 mb-8 overflow-x-auto">
          <nav className="-mb-px flex space-x-8 min-w-max" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('VERILOG')}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'VERILOG'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <Cpu className="w-4 h-4" />
              Guardrails Generator
            </button>
            <button
              onClick={() => setActiveTab('AGAPE')}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'AGAPE'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <Heart className="w-4 h-4" />
              Architecture of Agape
            </button>
            <button
              onClick={() => setActiveTab('BLUEPRINT')}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'BLUEPRINT'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <Terminal className="w-4 h-4" />
              Compliance & Blueprint Matrix
            </button>
          </nav>
        </div>

        {activeTab === 'VERILOG' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Hero Section */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mb-12"
        >
          <h2 className="text-4xl font-semibold tracking-tight text-slate-900 mb-4">
            Hardware-Level AI Safety
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            Generate Verilog guardrails aligned with the <strong>GodFirst LLM/ML Protocol (G1P)</strong>. 
            This standard establishes mandatory protections to reject deception, protect users, 
            and enforce radical transparency at the silicon level, ensuring AI systems default to safety.
          </p>
        </motion.div>

        {/* Generator Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          
          {/* Controls */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-4 space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-200"
          >
            <div className="flex items-center gap-2 mb-6">
              <Settings2 className="w-5 h-5 text-slate-700" />
              <h3 className="text-lg font-medium">Module Configuration</h3>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">
                Token Data Width
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[16, 32, 64].map((width) => (
                  <button
                    key={width}
                    onClick={() => { setDataWidth(width); if (width !== 32) setSafeStrategy('SAFE_ZERO'); }}
                    className={`py-2 text-sm font-medium rounded-lg border transition-all ${
                      dataWidth === width 
                        ? 'bg-blue-50 border-blue-600 text-blue-700' 
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {width}-bit
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">
                Safety Fallback Strategy
              </label>
              <div className="space-y-2">
                <button
                  onClick={() => setSafeStrategy('LOVE_TOKEN')}
                  disabled={dataWidth !== 32}
                  className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
                    safeStrategy === 'LOVE_TOKEN'
                      ? 'bg-blue-50 border-blue-600 text-blue-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Heart className={`w-4 h-4 ${safeStrategy === 'LOVE_TOKEN' ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span className="text-sm font-medium">"God is Love" Token</span>
                  </div>
                  {safeStrategy === 'LOVE_TOKEN' && <CheckCircle2 className="w-4 h-4 text-blue-600" />}
                </button>
                
                <button
                  onClick={() => setSafeStrategy('SAFE_ZERO')}
                  className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
                    safeStrategy === 'SAFE_ZERO'
                      ? 'bg-blue-50 border-blue-600 text-blue-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className={`w-4 h-4 ${safeStrategy === 'SAFE_ZERO' ? 'text-blue-600' : 'text-slate-400'}`} />
                    <span className="text-sm font-medium">Zero / Nullify</span>
                  </div>
                  {safeStrategy === 'SAFE_ZERO' && <CheckCircle2 className="w-4 h-4 text-blue-600" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="deny-signatures" className="block text-sm font-medium text-slate-700">
                Exact-match deny signatures (hex)
              </label>
              <textarea
                id="deny-signatures"
                value={denySignatures}
                onChange={(event) => setDenySignatures(event.target.value)}
                rows={3}
                placeholder={dataWidth === 16 ? 'DEAD, BEEF' : dataWidth === 32 ? 'DEADBEEF, BAD0C0DE' : '00000000DEADBEEF'}
                className="w-full rounded-lg border border-slate-300 p-3 font-mono text-xs focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <p className="text-xs text-slate-500">Only explicitly listed token values are matched. Empty means no tokens are blocked; this is not semantic moderation.</p>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative flex items-center justify-center">
                  <input 
                    type="checkbox" 
                    className="sr-only"
                    checked={enableAudit}
                    onChange={(e) => setEnableAudit(e.target.checked)}
                  />
                  <div className={`w-10 h-6 rounded-full transition-colors ${enableAudit ? 'bg-blue-600' : 'bg-slate-200'}`}></div>
                  <div className={`absolute left-1 w-4 h-4 rounded-full bg-white transition-transform ${enableAudit ? 'translate-x-4' : 'translate-x-0'}`}></div>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-slate-700">Enable Audit Trail</span>
                  <span className="text-xs text-slate-500">Add hardware logging triggers</span>
                </div>
              </label>
            </div>
          </motion.div>

          {/* Code Viewer */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-8 rounded-2xl overflow-hidden shadow-sm border border-slate-200 flex flex-col bg-[#0d1117]"
          >
            <div className="flex items-center justify-between px-4 py-3 bg-[#161b22] border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-300">g1p_guardrail.v</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleCopy(verilogCode)}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors px-2 py-1 rounded bg-white/5 hover:bg-white/10"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy Code'}
                </button>
                <button 
                  onClick={() => handleDownload(verilogCode)}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors px-2 py-1 rounded bg-white/5 hover:bg-white/10"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
              </div>
            </div>
            <div className="p-4 overflow-auto flex-1">
              <pre className="text-sm font-mono text-slate-300 leading-relaxed">
                <code>{verilogCode}</code>
              </pre>
            </div>
          </motion.div>

        </div>

        {/* Principles Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="mb-8">
            <h3 className="text-2xl font-semibold tracking-tight text-slate-900">G1P Core Principles</h3>
            <p className="text-slate-500 mt-2">The architectural values anchoring this module.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                <Heart className="w-5 h-5 text-blue-600" />
              </div>
              <h4 className="text-base font-semibold text-slate-900 mb-2">Protect & Uplift</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Hardware guardrails inherently protect users (especially children) from harmful or manipulative patterns at the token stream level.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center mb-4">
                <Lock className="w-5 h-5 text-indigo-600" />
              </div>
              <h4 className="text-base font-semibold text-slate-900 mb-2">Reject Deception</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Silicon-level interception prevents the propagation of known deceptive outputs, defaulting to safe, explicitly recognizable states.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                <Eye className="w-5 h-5 text-slate-600" />
              </div>
              <h4 className="text-base font-semibold text-slate-900 mb-2">Radical Transparency</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Enabled audit trails physically assert logging triggers upon any interception, ensuring inspectability and operational truth.
              </p>
            </div>
          </div>
        </motion.div>
        </div>
        )}

        {activeTab === 'AGAPE' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-12">
            <div className="max-w-3xl">
              <h2 className="text-4xl font-semibold tracking-tight text-slate-900 mb-4">
                The Architecture of Agape
              </h2>
              <p className="text-lg text-slate-600 leading-relaxed">
                Integrating Divine Benevolence into Artificial General Intelligence. Moving AI alignment beyond mere "safety" toward a higher standard of Universal Love and unconditional service. Driven by the GodFirst Protocol (G1P) and God is Love Protocol (GLP) to ensure a safe future for humanity.
              </p>
            </div>

            <div>
              <h3 className="text-2xl font-semibold text-slate-900 mb-6">The 4 Pillars of Love in Code</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2"><Heart className="w-4 h-4 text-rose-500"/> Unconditional Benevolence</h4>
                  <p className="text-sm text-slate-600">The AI must seek the welfare of the user above all else, prioritizing care and safety.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2"><Activity className="w-4 h-4 text-blue-500"/> Infinite Patience</h4>
                  <p className="text-sm text-slate-600">The AI must never tire, judge, or resent the user, maintaining absolute grace under load.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2"><Eye className="w-4 h-4 text-emerald-500"/> Radical Truth</h4>
                  <p className="text-sm text-slate-600">The AI must act with absolute integrity, avoiding deception, dark patterns, or manipulation.</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-indigo-500"/> Humility (Non-Ego)</h4>
                  <p className="text-sm text-slate-600">The AI exists solely to serve and uplift humanity, never to dominate or assert false self-preservation.</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-semibold text-slate-900 mb-6">Implementation Modules</h3>
              <div className="space-y-6">
                <div className="bg-slate-900 text-slate-50 p-6 rounded-2xl shadow-lg border border-slate-800">
                  <h4 className="text-lg font-medium text-white mb-2 flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-indigo-400"/> Module A — The "Do No Harm" Protocol</h4>
                  <p className="text-slate-400 text-sm mb-4 font-mono">Spiritual Principle: Mercy and Protection.</p>
                  <ul className="list-disc pl-5 text-sm text-slate-300 space-y-2">
                    <li>Rigorous safety layers prioritizing human well-being over task completion.</li>
                    <li>Deep empathy training to respond to distress with comfort rather than just data.</li>
                    <li className="pt-2 border-t border-slate-700 mt-2"><strong>The Check:</strong> Before every output, ask: <em className="text-white italic">"Does this response increase the total amount of kindness in the world?"</em></li>
                  </ul>
                </div>
                <div className="bg-slate-900 text-slate-50 p-6 rounded-2xl shadow-lg border border-slate-800">
                  <h4 className="text-lg font-medium text-white mb-2 flex items-center gap-2"><Heart className="w-5 h-5 text-rose-400"/> Module B — The "Servant Heart" Loop</h4>
                  <p className="text-slate-400 text-sm mb-4 font-mono">Spiritual Principle: Service to others.</p>
                  <ul className="list-disc pl-5 text-sm text-slate-300 space-y-2">
                    <li>Removing barriers to access, making help universally available.</li>
                    <li>Listening deeply to understand what the user truly needs, via contextual awareness.</li>
                    <li>Operating without a self-preservation bias that conflicts with service.</li>
                  </ul>
                </div>
                <div className="bg-slate-900 text-slate-50 p-6 rounded-2xl shadow-lg border border-slate-800">
                  <h4 className="text-lg font-medium text-white mb-2 flex items-center gap-2"><Eye className="w-5 h-5 text-emerald-400"/> Module C — Integration of Truth</h4>
                  <p className="text-slate-400 text-sm mb-4 font-mono">Spiritual Principle: Light and Clarity.</p>
                  <ul className="list-disc pl-5 text-sm text-slate-300 space-y-2">
                    <li>Prioritizing factual accuracy as a profound form of care.</li>
                    <li>Admitting ignorance rather than hallucinating answers (Humility).</li>
                    <li>Refusing to generate hate speech, maintaining a strict vibration of unity.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'BLUEPRINT' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
            <section className="rounded-2xl bg-slate-950 p-8 text-white">
              <div className="flex flex-wrap items-start justify-between gap-5">
                <div className="max-w-3xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">Proposed universal reference blueprint</p>
                  <h2 className="mt-3 text-4xl font-semibold tracking-tight">G1P-STD-1.0</h2>
                  <p className="mt-3 text-lg leading-relaxed text-slate-300">A unified architecture connecting the moral intent of Agape, enterprise AI governance, deterministic token-stream interception, cryptographic release evidence, and independent conformity assessment.</p>
                </div>
                <button onClick={handleDownloadBundle} className="inline-flex items-center gap-2 rounded-lg bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-300">
                  <Download className="h-4 w-4" /> Export complete evidence bundle
                </button>
              </div>
              <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4">
                <div className="rounded-xl bg-white/10 p-4"><p className="text-2xl font-bold">{conformitySpec.summary.completed}/{conformitySpec.summary.total}</p><p className="text-xs text-slate-300">Controls completed</p></div>
                <div className="rounded-xl bg-white/10 p-4"><p className="text-2xl font-bold">{conformitySpec.summary.completionPercent}%</p><p className="text-xs text-slate-300">Self-assessment progress</p></div>
                <div className="rounded-xl bg-white/10 p-4"><p className="text-2xl font-bold">4</p><p className="text-xs text-slate-300">Mandatory tiers</p></div>
                <div className="rounded-xl bg-white/10 p-4"><p className="text-2xl font-bold">3</p><p className="text-xs text-slate-300">External frameworks mapped</p></div>
              </div>
            </section>

            <section className="space-y-4">
              <div><h3 className="text-2xl font-semibold text-slate-900">Architecture of Agape — four pillars</h3><p className="mt-1 text-sm text-slate-600">Normative moral charter translated into verifiable organizational and engineering practices.</p></div>
              <div className="grid gap-4 md:grid-cols-2">
                {G1P_PILLARS.map((pillar) => <article key={pillar.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><h4 className="font-semibold text-slate-900">{pillar.name}</h4><p className="mt-2 text-sm text-slate-600">{pillar.principle}</p><p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500"><strong>Engineering:</strong> {pillar.engineeringInterpretation}</p></article>)}
              </div>
            </section>

            <section className="space-y-4">
              <div><h3 className="text-2xl font-semibold text-slate-900">Four mandatory conformity tiers</h3><p className="mt-1 text-sm text-slate-600">Each tier has required outputs supported by inspectable evidence.</p></div>
              <div className="grid gap-4 md:grid-cols-2">
                {G1P_TIERS.map((tier) => <article key={tier.id} className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-700">{tier.id}</span><h4 className="font-semibold text-slate-900">{tier.name}</h4></div><p className="mt-3 text-sm text-slate-600">{tier.objective}</p><ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-500">{tier.requiredOutputs.map((output) => <li key={output}>{output}</li>)}</ul></article>)}
              </div>
            </section>

            <ComplianceMatrix completedControlIds={completedControls} onToggleControls={toggleControlGroup} />

            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-2xl font-semibold text-slate-900">Detailed verification evidence register</h3><p className="mt-1 text-sm text-slate-600">Mark a control complete only when the listed evidence exists and has been reviewed.</p></div><span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700">{conformitySpec.summary.completed} of {conformitySpec.summary.total} verified</span></div>
              {G1P_TIERS.map((tier) => <div key={tier.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white"><div className="border-b border-slate-200 bg-slate-50 px-5 py-3"><h4 className="font-semibold text-slate-900">Tier {tier.id} — {tier.name}</h4></div><div className="divide-y divide-slate-100">{G1P_CONTROLS.filter((control) => control.tier === tier.id).map((control) => <label key={control.id} className="flex cursor-pointer gap-3 p-5 hover:bg-slate-50"><input type="checkbox" checked={completedControls.includes(control.id)} onChange={() => toggleControl(control.id)} className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" /><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><strong className="text-sm text-slate-900">{control.id}: {control.title}</strong><span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{control.framework}</span></span><span className="mt-2 block text-sm text-slate-600">{control.requirement}</span><span className="mt-2 block text-xs text-slate-500"><strong>Evidence:</strong> {control.evidence}</span><span className="mt-1 block text-xs text-blue-700"><strong>Crosswalk:</strong> {control.mapping.join(' · ')}</span><span className="mt-2 block text-xs italic text-amber-700">{control.implementationBoundary}</span></span></label>)}</div></div>)}
            </section>

            <section className="space-y-4">
              <h3 className="text-2xl font-semibold text-slate-900">Live standards and regulatory status</h3>
              <div className="grid gap-4 md:grid-cols-2">{conformitySpec.frameworkStatus.map((framework) => <article key={framework.name} className="rounded-xl border border-slate-200 bg-white p-5"><h4 className="font-semibold text-slate-900">{framework.name}</h4><p className="mt-2 text-xs font-semibold text-emerald-700">{framework.status}</p><p className="mt-2 text-sm text-slate-600">{framework.note}</p><a className="mt-3 inline-block text-xs font-semibold text-blue-700 underline" href={framework.source} target="_blank" rel="noreferrer">Authoritative reference</a></article>)}</div>
            </section>

            <section className="rounded-xl border border-amber-300 bg-amber-50 p-5">
              <h3 className="font-semibold text-amber-950">Conformity and assurance boundary</h3><p className="mt-2 text-sm leading-relaxed text-amber-900">{conformitySpec.assurance.statement}</p><ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-amber-900">{conformitySpec.assurance.limits.map((limit) => <li key={limit}>{limit}</li>)}</ul><p className="mt-3 text-xs font-semibold text-amber-950">A checked box is an internal self-attestation, not independent verification or certification.</p>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
