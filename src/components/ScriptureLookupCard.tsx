import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Search,
  ExternalLink,
  AlertCircle
} from 'lucide-react';

import { ScriptureVerse } from '../types/study';
import { lookupScripture } from '../data/scriptures';

interface ScriptureLookupCardProps {
  activeScriptureRef: string | null;
  entryKeyScriptures: string[];
  scriptureDB: Record<string, ScriptureVerse>;
  onSelectScripture: (ref: string) => void;
}

export const ScriptureLookupCard: React.FC<
  ScriptureLookupCardProps
> = ({
  activeScriptureRef,
  entryKeyScriptures,
  scriptureDB,
  onSelectScripture
}) => {
  const [quickQuery, setQuickQuery] = useState('');
  const [showLocalText, setShowLocalText] = useState(false);

  const targetRef =
    activeScriptureRef ??
    entryKeyScriptures[0] ??
    '창세기 1:1';

  const resolvedVerse = useMemo(
    () => lookupScripture(targetRef, scriptureDB),
    [targetRef, scriptureDB]
  );

  const searchSuggestions = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();

    if (!q) return [];

    return Object.values(scriptureDB)
      .filter(v =>
        v.ref.toLowerCase().includes(q) ||
        v.text.toLowerCase().includes(q) ||
        v.book.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [quickQuery, scriptureDB]);

  const officialSearchUrl =
    'https://wol.jw.org/ko/wol/s/r8/lp-ko?q=' +
    encodeURIComponent(targetRef);

  const selectVerse = (ref: string) => {
    onSelectScripture(ref);
    setQuickQuery('');
    setShowLocalText(false);
  };

  return (
    <section
      aria-label="성구 빠른 대조"
      className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400" />

          <h3 className="text-sm font-semibold">
            성구 빠른 대조
          </h3>
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          신세계역 2014년 개정판 기준 · 원문 대조 필요
        </p>
      </div>

      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 shrink-0" />

          <input
            type="text"
            value={quickQuery}
            onChange={e => setQuickQuery(e.target.value)}
            placeholder="성구 또는 단어 검색"
            className="w-full min-w-0 p-2 text-sm border rounded bg-white text-gray-900 dark:bg-[#262320] dark:text-white dark:border-gray-700"
          />
        </div>

        {searchSuggestions.length > 0 && (
          <div className="mt-2 space-y-1">
            {searchSuggestions.map(item => (
              <button
                key={item.ref}
                type="button"
                onClick={() => selectVerse(item.ref)}
                className="block w-full text-left p-2 text-sm rounded hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {item.ref}
              </button>
            ))}
          </div>
        )}
      </div>

      {entryKeyScriptures.length > 0 && (
        <div className="flex gap-2 p-3 overflow-x-auto">
          {entryKeyScriptures.map(ref => (
            <button
              key={ref}
              type="button"
              onClick={() => selectVerse(ref)}
              className={`px-3 py-1.5 rounded text-xs whitespace-nowrap ${
                targetRef === ref
                  ? 'bg-blue-800 text-white'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-white'
              }`}
            >
              {ref}
            </button>
          ))}
        </div>
      )}

      <div className="p-4 space-y-3">
        <h4 className="font-semibold text-blue-800 dark:text-blue-300">
          {targetRef}
        </h4>

        <div
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />

            <p>
              로컬 성구 데이터는 공식 신세계역
              2014년 개정판과 대조가 완료되지 않았습니다.
            </p>
          </div>
        </div>

        {resolvedVerse ? (
          <>
            <button
              type="button"
              onClick={() => setShowLocalText(prev => !prev)}
              aria-expanded={showLocalText}
              className="text-sm font-medium text-blue-800 underline dark:text-blue-300"
            >
              {showLocalText
                ? '미검증 참고 문장 숨기기'
                : '미검증 참고 문장 보기'}
            </button>

            {showLocalText && (
              <div className="space-y-2">
                <blockquote className="p-3 bg-[#FBF9F5] dark:bg-[#141210] rounded border dark:border-gray-700 text-sm leading-relaxed">
                  {resolvedVerse.text}
                </blockquote>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  이 문장은 로컬 참고 자료이며
                  공식 번역문과 일치한다고 검증되지 않았습니다.
                </p>

                {resolvedVerse.translationNote && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {resolvedVerse.translationNote}
                  </p>
                )}
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-gray-600 dark:text-gray-300">
            이 성구는 로컬 데이터에 등록되어 있지 않습니다.
          </p>
        )}

        <a
          href={officialSearchUrl}
          target="insight_official_bible"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full p-3 bg-[#1E3A5F] text-white rounded-lg text-sm font-medium hover:bg-[#152A45]"
        >
          <ExternalLink className="w-4 h-4" />
          공식 신세계역에서 확인
        </a>

        <p className="text-xs text-center text-gray-500 dark:text-gray-400">
          공식 확인 버튼은 별도 창에서 검색 결과를 엽니다.
          브라우저 설정에 따라 창이 재사용되지 않을 수 있습니다.
        </p>
      </div>
    </section>
  );
};
