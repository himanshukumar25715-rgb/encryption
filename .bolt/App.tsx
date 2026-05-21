import { useState, useCallback } from 'react';
import { KeyRound, Lock, Unlock, RefreshCw, Copy, Check } from 'lucide-react';

function generateKey(): string {
  const chars: number[] = [];
  for (let i = 32; i < 127; i++) chars.push(i);
  const shuffled = [...chars];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.map(c => String.fromCharCode(c)).join('');
}

const ORIGINAL = Array.from({ length: 95 }, (_, i) => String.fromCharCode(i + 32)).join('');

function encryptMessage(message: string, key: string): string {
  return message
    .split('')
    .map(ch => {
      const idx = ORIGINAL.indexOf(ch);
      return idx >= 0 ? key[idx] : ch;
    })
    .join('');
}

function decryptMessage(message: string, key: string): string {
  return message
    .split('')
    .map(ch => {
      const idx = key.indexOf(ch);
      return idx >= 0 ? ORIGINAL[idx] : ch;
    })
    .join('');
}

type Tab = 'encrypt' | 'decrypt';

export default function App() {
  const [key, setKey] = useState<string>(() => generateKey());
  const [tab, setTab] = useState<Tab>('encrypt');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [keyVisible, setKeyVisible] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [keyGenerated, setKeyGenerated] = useState(false);

  const handleNewKey = useCallback(() => {
    const newKey = generateKey();
    setKey(newKey);
    setInput('');
    setOutput('');
    setKeyGenerated(true);
    setTimeout(() => setKeyGenerated(false), 2000);
  }, []);

  const handleProcess = useCallback(() => {
    if (!input.trim()) return;
    if (tab === 'encrypt') {
      setOutput(encryptMessage(input, key));
    } else {
      setOutput(decryptMessage(input, key));
    }
  }, [input, key, tab]);

  const copyKey = useCallback(() => {
    navigator.clipboard.writeText(key);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  }, [key]);

  const copyOutput = useCallback(() => {
    navigator.clipboard.writeText(output);
    setCopiedOutput(true);
    setTimeout(() => setCopiedOutput(false), 2000);
  }, [output]);

  const switchTab = (t: Tab) => {
    setTab(t);
    setInput('');
    setOutput('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <KeyRound size={18} className="text-emerald-400" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-100">CipherKey</h1>
            <p className="text-xs text-slate-500">Substitution cipher tool</p>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-10 flex flex-col gap-8">

        {/* Key Section */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <KeyRound size={16} className="text-emerald-400" />
              <span className="font-medium text-slate-200 text-sm">Cipher Key</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setKeyVisible(v => !v)}
                className="text-xs text-slate-400 hover:text-slate-200 transition-colors px-3 py-1.5 rounded-md hover:bg-slate-800"
              >
                {keyVisible ? 'Hide' : 'Show'} key
              </button>
              <button
                onClick={copyKey}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors px-3 py-1.5 rounded-md hover:bg-slate-800"
              >
                {copiedKey ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                {copiedKey ? 'Copied' : 'Copy'}
              </button>
              <button
                onClick={handleNewKey}
                className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md border transition-all ${
                  keyGenerated
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-slate-100'
                }`}
              >
                <RefreshCw size={13} className={keyGenerated ? 'text-emerald-400' : ''} />
                {keyGenerated ? 'Generated!' : 'New Key'}
              </button>
            </div>
          </div>
          <div className="px-6 py-4">
            {keyVisible ? (
              <div className="font-mono text-xs text-slate-300 break-all leading-relaxed bg-slate-950/60 rounded-lg p-4 border border-slate-800 select-all">
                {key}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="flex gap-1">
                  {Array.from({ length: 20 }).map((_, i) => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                  ))}
                  <span className="text-slate-600 text-xs ml-1">...</span>
                </div>
                <span className="text-slate-500 text-xs">95-character substitution key</span>
              </div>
            )}
          </div>
          <div className="px-6 pb-5">
            <div className="grid grid-cols-2 gap-3 text-xs text-slate-500">
              <div className="bg-slate-950/40 rounded-lg p-3 border border-slate-800">
                <div className="text-slate-400 font-medium mb-1">Original charset</div>
                <div className="font-mono text-slate-500 truncate">ASCII 32-126 (printable)</div>
              </div>
              <div className="bg-slate-950/40 rounded-lg p-3 border border-slate-800">
                <div className="text-slate-400 font-medium mb-1">Key length</div>
                <div className="font-mono text-slate-500">{key.length} characters</div>
              </div>
            </div>
          </div>
        </section>

        {/* Encrypt / Decrypt Section */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-800">
            <button
              onClick={() => switchTab('encrypt')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors relative ${
                tab === 'encrypt'
                  ? 'text-emerald-400'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Lock size={15} />
              Encrypt
              {tab === 'encrypt' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-t-full" />
              )}
            </button>
            <button
              onClick={() => switchTab('decrypt')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors relative ${
                tab === 'decrypt'
                  ? 'text-emerald-400'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Unlock size={15} />
              Decrypt
              {tab === 'decrypt' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-t-full" />
              )}
            </button>
          </div>

          <div className="p-6 flex flex-col gap-4">
            {/* Input */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2">
                {tab === 'encrypt' ? 'Plaintext message' : 'Encrypted message'}
              </label>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={
                  tab === 'encrypt'
                    ? 'Enter the message to encrypt...'
                    : 'Paste the encrypted message here...'
                }
                rows={4}
                className="w-full bg-slate-950/60 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 font-mono resize-none focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20 transition-all"
              />
            </div>

            {/* Action button */}
            <button
              onClick={handleProcess}
              disabled={!input.trim()}
              className="self-start flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white font-medium text-sm transition-all active:scale-95"
            >
              {tab === 'encrypt' ? <Lock size={15} /> : <Unlock size={15} />}
              {tab === 'encrypt' ? 'Encrypt' : 'Decrypt'}
            </button>

            {/* Output */}
            {output && (
              <div className="rounded-xl border border-slate-700 bg-slate-950/60 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800">
                  <span className="text-xs font-medium text-slate-400">
                    {tab === 'encrypt' ? 'Encrypted result' : 'Decrypted result'}
                  </span>
                  <button
                    onClick={copyOutput}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-200 transition-colors"
                  >
                    {copiedOutput ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    {copiedOutput ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="px-4 py-3 font-mono text-sm text-emerald-300 break-all leading-relaxed select-all">
                  {output}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* How it works */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 px-6 py-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-3">How it works</h2>
          <ol className="space-y-2 list-none">
            <li className="flex gap-3 text-sm text-slate-500">
              <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs text-slate-400 shrink-0 mt-0.5">1</span>
              <span>A key is generated by shuffling all 95 printable ASCII characters (space through tilde).</span>
            </li>
            <li className="flex gap-3 text-sm text-slate-500">
              <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs text-slate-400 shrink-0 mt-0.5">2</span>
              <span>Each character in your message is looked up in the original charset and replaced by the character at the same position in the shuffled key.</span>
            </li>
            <li className="flex gap-3 text-sm text-slate-500">
              <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs text-slate-400 shrink-0 mt-0.5">3</span>
              <span>Decryption reverses the process — each character is found in the key and mapped back to the original charset.</span>
            </li>
          </ol>
        </section>
      </main>

      <footer className="border-t border-slate-800 py-4 text-center text-xs text-slate-700">
        Substitution cipher &mdash; educational use only
      </footer>
    </div>
  );
}
