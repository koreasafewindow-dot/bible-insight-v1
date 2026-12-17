import React, { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { ScriptureVerse } from '../types/study';
import { lookupScripture } from '../data/scriptures';

interface ScriptureLookupCardProps {
  activeScriptureRef: string | null;
  entryKeyScriptures: string[];
  scriptureDB: Record<string, ScriptureVerse>;
  onSelectScripture: (ref: string) => void;
}

export const ScriptureLookupCard: React.FC<ScriptureLookupCardProps> = ({
  activeScriptureRef,
  entryKeyScriptures,
  scriptureDB,
  onSelectScripture
}) => {
  const [quickQuery, setQuickQuery] = useState('');

  const targetRef = activeScriptureRef ?? entryKeyScriptures[0] ?? '창세기 1:1';
  const resolvedVerse = useMemo(
    () => lookupScripture(targetRef, scriptureDB),
    [targetRef, scriptureDB]
  );

  const searchSuggestions = useMemo(() => {
    const q = quickQuery.trim();
    if (!q) return [];
    return Object.values(scriptureDB)
      .filter(
        (v) =>
          v.ref.includes(q) ||
          v.text.includes(q) ||
          v.book.includes(q)
      )
      .slice(0, 6);
  }, [quickQuery, scriptureDB]);

  return (
    <section
      aria-label="성구 빠른 대조"
      className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-[#EFEAE0] dark:border-[#2E2A25] bg-[#F7F4EE] dark:bg-[#24201C] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#1E3A5F] dark:text-[#60A5FA]" />
          <h3 className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
            성구 빠른 대조
          </h3>
        </div>
        <span className="text-xs text-[#78716C] dark:text-[#A8A29E] whitespace-nowrap">
          신세계역 (2014)
        </span>
      </div>

      {/* Quick search inside scriptureDB */}
      <div className="px-4 py-2.5 border-b border-[#EFEAE0] dark:border-[#2E2A25] bg-[#FBF9F5] dark:bg-[#181614]">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#78716C] dark:text-[#A8A29E] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="성구 검색 (예: 누가복음 13:18-19, 겨자씨)"
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4] placeholder:text-[#78716C] dark:placeholder:text-[#78716C] focus:outline-none focus:border-[#1E3A5F] dark:focus:border-[#60A5FA]"
          />
        </div>
        {searchSuggestions.length > 0 && (
          <div className="mt-2 space-y-1 max-h-36 overflow-y-auto">
            {searchSuggestions.map((item) => (
              <button
                key={item.ref}
                type="button"
                onClick={() => {
                  onSelectScripture(item.ref);
                  setQuickQuery('');
                }}
                className="w-full text-left px-2.5 py-1.5 rounded text-xs hover:bg-[#EFEAE0] dark:hover:bg-[#292524] transition-colors flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="font-semibold text-[#1E3A5F] dark:text-[#93C5FD] whitespace-nowrap">
                  {item.ref}
                </span>
                <span className="text-[#57534E] dark:text-[#A8A29E] truncate">{item.text}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Key scriptures selector */}
      {entryKeyScriptures.length > 0 && (
        <div className="px-4 py-2 border-b border-[#EFEAE0] dark:border-[#2E2A25] flex items-center gap-1.5 overflow-x-auto">
          {entryKeyScriptures.map((ref) => {
            const isSelected = targetRef === ref;
            return (
              <button
                key={ref}
                type="button"
                onClick={() => onSelectScripture(ref)}
                className={`px-2 py-1 text-xs rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#1E3A5F] dark:bg-[#2563EB] text-white font-medium'
                    : 'bg-[#F3EFE7] dark:bg-[#292524] text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#E5DFD3] dark:hover:bg-[#34302B]'
                }`}
              >
                {ref}
              </button>
            );
          })}
        </div>
      )}

      {/* Resolved Verse Display */}
      <div className="p-4">
        {resolvedVerse ? (
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-bold text-[#1E3A5F] dark:text-[#93C5FD]">
                {resolvedVerse.ref}
              </span>
              <span className="text-[11px] text-[#78716C] dark:text-[#A8A29E] font-mono-tabular">
                수록 성구 DB 확인됨
              </span>
            </div>
            <blockquote className="font-editorial text-[15px] leading-[1.75] text-[#1C1917] dark:text-[#E7E5E4] bg-[#FBF9F5] dark:bg-[#141210] border border-[#EFEAE0] dark:border-[#2E2A25] rounded-md p-3.5">
              “{resolvedVerse.text}”
            </blockquote>
            {resolvedVerse.translationNote && (
              <p className="text-xs text-[#78716C] dark:text-[#A8A29E] leading-relaxed">
                {resolvedVerse.translationNote}
              </p>
            )}
          </div>
        ) : (
          <div className="p-3.5 bg-[#FEF2F2] dark:bg-[#450A0A]/40 border border-[#FECACA] dark:border-[#991B1B] rounded-md text-xs text-[#991B1B] dark:text-[#FCA5A5] space-y-1">
            <p className="font-semibold">{targetRef} — 로컬 성구 DB 미등록 구절</p>
            <p className="text-[#7F1D1D] dark:text-[#FECACA]">
              상단 ‘📥 병합/백업’을 통해 새 성구 DB JSON을 병합하면 즉시 대조할 수 있습니다.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
