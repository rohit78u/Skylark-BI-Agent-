'use client';

import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { Sparkles, Paperclip, ArrowUpRight, AlertTriangle, Send } from 'lucide-react';
import { sendChatQuery } from '@/lib/api';
import { ChatQueryResponse } from '@/lib/types';

const SUGGESTED_QUESTIONS = [
  'How much pipeline do we have this quarter?',
  'Which projects are delayed?',
  'Compare sales pipeline with project execution',
  'How much revenue have we collected?',
  'Prepare leadership update',
];

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text?: string;
  response?: ChatQueryResponse;
}

export function ChatInterface() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleSend = async (queryText: string) => {
    if (!queryText.trim() || loading) return;

    const userMsgId = Date.now().toString();
    const userMsg: ChatMessage = { id: userMsgId, sender: 'user', text: queryText };
    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setLoading(true);

    try {
      const data = await sendChatQuery(queryText);
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        response: data,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: 'Sorry, I encountered an issue retrieving business data. Please try again.',
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery && messages.length === 0) {
      handleSend(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-6xl mx-auto p-6 justify-between">
      {/* Scrollable Chat Area */}
      <div className="flex-1 overflow-y-auto space-y-6 pr-2 pb-6">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text font-bold text-slate-900 text-xl mb-1">
            <Sparkles className="w-6 h-6 text-brand-600" />
            <h2>AI Analyst</h2>
          </div>
          <p className="text-xs text-slate-500">
            Ask questions about your business data in natural language.
          </p>
        </div>

        {/* Suggested Questions Section */}
        <div className="mb-8">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
            SUGGESTED QUESTIONS
          </div>
          <div className="flex flex-wrap gap-2.5">
            {SUGGESTED_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-lg px-3.5 py-2 transition-all cursor-pointer shadow-2xs text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Messages */}
        {messages.map((msg) => {
          if (msg.sender === 'user') {
            return (
              <div key={msg.id} className="flex justify-end my-4">
                <div className="bg-brand-50 text-brand-900 border border-brand-100 rounded-2xl rounded-tr-xs px-4 py-2.5 text-xs font-semibold max-w-lg shadow-xs">
                  {msg.text}
                </div>
              </div>
            );
          }

          if (msg.response) {
            const res = msg.response;
            return (
              <div key={msg.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs my-4 max-w-4xl">
                {/* Executive Summary Header */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 text-brand-700 font-bold text-sm mb-2">
                    <Sparkles className="w-4 h-4 text-brand-600" />
                    <span>Executive Summary</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {res.executive_summary}
                  </p>
                </div>

                <div className="border-t border-slate-100 my-4" />

                {/* Key Insights */}
                <div className="mb-4">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    KEY INSIGHTS
                  </div>
                  <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                    {res.key_insights.map((insight, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-slate-400 font-bold">•</span>
                        <span>{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Actionable Guidance Callout */}
                {res.actionable_guidance && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 my-4">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                      ACTIONABLE GUIDANCE
                    </div>
                    <p className="text-xs text-slate-800 font-medium leading-relaxed">
                      {res.actionable_guidance}
                    </p>
                  </div>
                )}

                {/* Supporting Metrics */}
                {res.supporting_metrics && res.supporting_metrics.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4">
                    {res.supporting_metrics.map((m, idx) => (
                      <div key={idx} className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
                        <span className="text-[10px] font-medium text-slate-500 block mb-1">
                          {m.title}
                        </span>
                        <span className="text-base font-bold text-slate-900">{m.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Footer Sources & Warnings */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 mt-4 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 font-medium">Sources:</span>
                    {res.sources.map((src, idx) => (
                      <span
                        key={idx}
                        className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium text-[10px]"
                      >
                        {src}
                      </span>
                    ))}
                  </div>

                  {res.data_quality_warnings && res.data_quality_warnings.length > 0 && (
                    <div className="flex items-center gap-1.5 text-amber-700 font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                      <span>{res.data_quality_warnings[0]}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="bg-white rounded-xl border border-slate-200 p-4 text-xs text-slate-600 max-w-xl">
              {msg.text}
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-600 p-4 bg-brand-50/50 rounded-xl border border-brand-100 w-fit">
            <Sparkles className="w-4 h-4 animate-spin text-brand-600" />
            <span>Analyzing live Monday.com & business metrics...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Floating Input Bar matching Figma */}
      <div className="pt-2 pb-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(inputQuery);
          }}
          className="bg-white border border-slate-200 rounded-2xl p-2 pl-4 flex items-center gap-3 shadow-md focus-within:ring-2 focus-within:ring-brand-500 transition-all"
        >
          <button type="button" className="text-slate-400 hover:text-slate-600">
            <Paperclip className="w-4 h-4" />
          </button>

          <input
            type="text"
            placeholder="Ask a question about your business data..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            className="flex-1 bg-transparent border-none text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!inputQuery.trim() || loading}
            className="bg-brand-600 hover:bg-brand-700 text-white p-2.5 rounded-xl disabled:opacity-40 transition-all flex items-center justify-center cursor-pointer shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
