'use client';
import { useState } from 'react';

export default function SentimentReportPage() {
  const [tickets, setTickets] = useState('');
  const [history, setHistory] = useState<{ q: string; a: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const analyze = async () => {
    if (!tickets.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tickets }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setHistory(prev => [{ q: tickets, a: data.result }, ...prev]);
      setTickets('');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-violet-400 mb-2">📊 AI Sentiment Trend Reporter</h1>
          <p className="text-gray-400">Analyze support ticket sentiment trends and generate actionable reports.</p>
        </div>

        <div className="rounded-xl border border-violet-500/30 p-6 mb-6 bg-violet-500/10">
          <label className="block text-sm text-gray-300 mb-2 font-medium">
            Support Tickets (one per line, paste multiple for trend analysis)
          </label>
          <textarea
            className="w-full bg-gray-900/60 border border-gray-700 rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 transition-colors"
            rows={10}
            placeholder={"[Ticket 1] Subject: Can't login — I have been trying for 2 days. This is ridiculous. Fix it now!\n\n[Ticket 2] Subject: Feature request — Would love a dark mode option please 🙏\n\n[Ticket 3] Subject: Billing issue — I was charged twice for my subscription. Please refund.\n\n[Ticket 4] Subject: Love the new update! — The performance improvements are noticeable. Great work team!"}
            value={tickets}
            onChange={e => setTickets(e.target.value)}
            disabled={loading}
          />
          <button
            onClick={analyze}
            disabled={loading || !tickets.trim()}
            className="mt-4 px-6 py-3 rounded-lg font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors disabled:opacity-50"
          >
            {loading ? '⏳ Generating Report...' : '📈 Generate Sentiment Report'}
          </button>
          {error && <p className="mt-3 text-red-400 text-sm">{error}</p>}
        </div>

        {history.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-300">Report History</h2>
            {history.map((item, i) => (
              <div key={i} className="rounded-xl border border-gray-700 bg-gray-900/50 p-5">
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Tickets Analyzed</p>
                <pre className="text-gray-300 text-sm mb-4 whitespace-pre-wrap font-mono">{item.q}</pre>
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Sentiment Report</p>
                <div className="text-gray-100 text-sm whitespace-pre-wrap">{item.a}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
