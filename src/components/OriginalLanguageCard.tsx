import React from 'react';
import { OriginalWordInfo } from '../types/study';

interface OriginalLanguageCardProps {
  originalWord?: OriginalWordInfo;
  entryTitle: string;
}

export const OriginalLanguageCard: React.FC<OriginalLanguageCardProps> = ({
  originalWord,
  entryTitle
}) => {
  if (!originalWord) {
    return null;
  }

  return (
    <section
      aria-label={`${entryTitle} 원어 표현과 의미`}
      className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-[#EFEAE0] dark:border-[#2E2A25] bg-[#F7F4EE] dark:bg-[#24201C] flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
          🔤 원어 표현과 의미
        </h3>
        <span className="text-xs font-medium text-[#1E3A5F] dark:text-[#93C5FD]">
          {originalWord.language}
        </span>
      </div>

      <div className="p-4 space-y-3">
        {/* Primary Original Script Box */}
        <div className="bg-[#FBF9F5] dark:bg-[#141210] border border-[#EFEAE0] dark:border-[#2E2A25] rounded-md px-3.5 py-3">
          <div
            className="text-2xl font-serif font-semibold text-[#1C1917] dark:text-[#F5F5F4] tracking-wide leading-snug"
            dir="auto"
          >
            {originalWord.originalScript}
          </div>
          <div className="mt-1.5 text-xs text-[#57534E] dark:text-[#A8A29E] flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-semibold text-[#1E3A5F] dark:text-[#93C5FD]">
              {originalWord.koreanTranslit}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular italic">{originalWord.englishTranslit}</span>
          </div>
        </div>

        {/* Basic Meaning & Nuance */}
        <dl className="space-y-2.5 text-[13px]">
          <div>
            <dt className="text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] mb-0.5">
              기본 의미
            </dt>
            <dd className="text-[#1C1917] dark:text-[#E7E5E4] font-medium leading-relaxed">
              {originalWord.basicMeaning}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] mb-0.5">
              성경적 뉘앙스
            </dt>
            <dd className="text-[#44403C] dark:text-[#D6D3D1] leading-relaxed">
              {originalWord.biblicalNuance}
            </dd>
          </div>
        </dl>

        {/* Secondary Word if present */}
        {originalWord.secondaryWord && (
          <div className="pt-2.5 border-t border-[#EFEAE0] dark:border-[#2E2A25] text-xs space-y-1">
            <div className="flex items-center justify-between text-[#78716C] dark:text-[#A8A29E]">
              <span className="font-semibold">
                대응 원어 ({originalWord.secondaryWord.language})
              </span>
              <span className="font-mono-tabular">
                {originalWord.secondaryWord.englishTranslit}
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span
                className="text-base font-serif font-semibold text-[#1C1917] dark:text-[#F5F5F4]"
                dir="auto"
              >
                {originalWord.secondaryWord.originalScript}
              </span>
              <span className="text-[#44403C] dark:text-[#D6D3D1]">
                {originalWord.secondaryWord.koreanTranslit} —{' '}
                {originalWord.secondaryWord.basicMeaning}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
