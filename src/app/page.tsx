"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { ABTest, Variant } from "@/lib/types";
import { getTests, createTest, updateVariant, addVariant, deleteTest, pickWinner } from "@/lib/storage";

const COLORS = ["#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#a855f7"];

export default function Home() {
  const [tests, setTests] = useState<ABTest[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [expandedTest, setExpandedTest] = useState<string | null>(null);

  const refresh = useCallback(() => setTests(getTests()), []);
  useEffect(() => { refresh(); }, [refresh]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createTest(title.trim(), url || undefined);
    setTitle(""); setUrl("");
    setShowCreate(false);
    refresh();
  };

  const handleUpdateMetrics = (testId: string, variantId: string, impressions: string, clicks: string) => {
    updateVariant(testId, variantId, {
      impressions: parseInt(impressions) || 0,
      clicks: parseInt(clicks) || 0,
    });
    refresh();
  };

  const activeTests = tests.filter((t) => t.status === "active");
  const completedTests = tests.filter((t) => t.status === "completed");

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Thumbnail A/B Tester</h1>
            <p className="text-gray-500">Compare thumbnail CTR performance</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            + New Test
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <p className="text-sm text-gray-500">Active Tests</p>
            <p className="text-2xl font-bold text-blue-600">{activeTests.length}</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <p className="text-sm text-gray-500">Completed</p>
            <p className="text-2xl font-bold text-green-600">{completedTests.length}</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <p className="text-sm text-gray-500">Total Variants Tested</p>
            <p className="text-2xl font-bold text-purple-600">{tests.reduce((s, t) => s + t.variants.length, 0)}</p>
          </div>
        </div>

        {/* Active Tests */}
        {activeTests.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Active Tests</h2>
            {activeTests.map((test) => (
              <div key={test.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center cursor-pointer"
                  onClick={() => setExpandedTest(expandedTest === test.id ? null : test.id)}>
                  <div>
                    <h3 className="font-semibold">{test.videoTitle}</h3>
                    <p className="text-xs text-gray-500">Started: {test.startDate} | {test.variants.length} variants</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={(e) => { e.stopPropagation(); addVariant(test.id); refresh(); }}
                      className="text-xs px-3 py-1 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                      + Variant
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); pickWinner(test.id); refresh(); }}
                      className="text-xs px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700">
                      Pick Winner
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); deleteTest(test.id); refresh(); }}
                      className="text-xs px-3 py-1 text-red-500 hover:text-red-700">✕</button>
                  </div>
                </div>

                {expandedTest === test.id && (
                  <div className="p-4 space-y-4">
                    {/* CTR Chart */}
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={test.variants.map((v) => ({ name: `Variant ${v.label}`, ctr: v.ctr }))}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                          <XAxis dataKey="name" />
                          <YAxis tickFormatter={(v) => `${v}%`} />
                          <Tooltip formatter={(v: number) => `${v.toFixed(2)}%`} />
                          <Bar dataKey="ctr" radius={[4, 4, 0, 0]}>
                            {test.variants.map((_, i) => (
                              <Cell key={i} fill={COLORS[i % COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Variant cards */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {test.variants.map((v, i) => (
                        <div key={v.id} className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold" style={{ color: COLORS[i % COLORS.length] }}>
                              Variant {v.label}
                            </span>
                            <span className="text-lg font-bold">{v.ctr.toFixed(2)}%</span>
                          </div>
                          {v.imageUrl && (
                            <img src={v.imageUrl} alt={v.label} className="w-full rounded aspect-video object-cover" />
                          )}
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] text-gray-500">Impressions</label>
                              <input type="number" value={v.impressions || ""} placeholder="0"
                                onChange={(e) => handleUpdateMetrics(test.id, v.id, e.target.value, String(v.clicks))}
                                className="w-full rounded border border-gray-300 dark:border-gray-700 px-2 py-1 text-sm dark:bg-gray-800" />
                            </div>
                            <div>
                              <label className="text-[10px] text-gray-500">Clicks</label>
                              <input type="number" value={v.clicks || ""} placeholder="0"
                                onChange={(e) => handleUpdateMetrics(test.id, v.id, String(v.impressions), e.target.value)}
                                className="w-full rounded border border-gray-300 dark:border-gray-700 px-2 py-1 text-sm dark:bg-gray-800" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Completed Tests */}
        {completedTests.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-xl font-semibold">Completed Tests</h2>
            {completedTests.map((test) => {
              const winner = test.variants.find((v) => v.id === test.winner);
              return (
                <div key={test.id} className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-green-200 dark:border-green-800">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold">{test.videoTitle}</h3>
                      <p className="text-xs text-gray-500">{test.startDate} to {test.endDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-green-600 font-medium">🏆 Winner: Variant {winner?.label}</p>
                      <p className="text-xs text-gray-500">CTR: {winner?.ctr.toFixed(2)}%</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tests.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-6xl mb-4">🖼️</p>
            <p className="text-lg">No A/B tests yet</p>
            <p className="text-sm">Create your first test to start comparing thumbnails</p>
          </div>
        )}

        {/* Create Modal */}
        {showCreate && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowCreate(false)}>
            <form onSubmit={handleCreate} onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md shadow-xl space-y-4">
              <h2 className="text-xl font-bold">New A/B Test</h2>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Video title *"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="YouTube URL (optional)"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <p className="text-xs text-gray-500">Two variants (A & B) will be created. You can add more later.</p>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowCreate(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Create Test</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
