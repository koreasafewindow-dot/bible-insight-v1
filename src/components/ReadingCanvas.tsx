import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Circle,
  Edit3,
  ExternalLink,
  Highlighter,
  MapPin,
  Trash2
} from 'lucide-react';
import {
  HighlightColor,
  HighlightRecord,
  InsightEntry,
  PlaceInfo
} from '../types/study';
import { parseInteractiveParagraph, TextSegment } from '../utils/textParser';

interface ReadingCanvasProps {
  entry: InsightEntry;
  placeDB: Record<string, PlaceInfo>;
  isRead: boolean;
  highlights: HighlightRecord[];
  activePlaceId: string | null;
  activeScriptureRef: string | null;
  onToggleRead: (entryId: string) => void;
  onEditStudy: () => void;
  onClickScripture: (ref: string) => void;
  onClickPlace: (placeId: string) => void;
  onAddHighlight: (entryId: string, text: string, color: HighlightColor) => void;
  onRemoveHighlight: (entryId: string, highlightId: string) => void;
}

const HIGHLIGHT_CLASSES: Record<HighlightColor, string> = {
  yellow: 'bg-[#FEF08A] dark:bg-[#854D0E]/70 text-[#1C1917] dark:text-[#FEF9C3] rounded-xs px-0.5',
  green: 'bg-[#BBF7D0] dark:bg-[#166534]/70 text-[#1C1917] dark:text-[#DCFCE7] rounded-xs px-0.5',
  blue: 'bg-[#BFDBFE] dark:bg-[#1E40AF]/70 text-[#1C1917] dark:text-[#DBEAFE] rounded-xs px-0.5'
};

function renderTextWithHighlights(
  text: string,
  highlights: HighlightRecord[]
): React.ReactNode {
  if (!highlights.length || !text) return text;

  for (const hl of highlights) {
    const idx = text.indexOf(hl.text);
    if (idx !== -1) {
      const before = text.slice(0, idx);
      const match = text.slice(idx, idx + hl.text.length);
      const after = text.slice(idx + hl.text.length);
      return (
        <>
          {renderTextWithHighlights(before, highlights)}
          <mark className={HIGHLIGHT_CLASSES[hl.color]}>{match}</mark>
          {renderTextWithHighlights(after, highlights)}
        </>
      );
    }
  }
  return text;
}

export const ReadingCanvas: React.FC<ReadingCanvasProps> = ({
  entry,
  placeDB,
  isRead,
  highlights,
  activePlaceId,
  activeScriptureRef,
  onToggleRead,
  onEditStudy,
  onClickScripture,
  onClickPlace,
  onAddHighlight,
  onRemoveHighlight
}) => {
  const [selectedSnippet, setSelectedSnippet] = useState('');
  const [highlighterOpen, setHighlighterOpen] = useState(false);

  const handleTextMouseUp = () => {
    const sel = window.getSelection()?.toString().trim() ?? '';
    if (sel.length >= 2 && sel.length <= 180) {
      setSelectedSnippet(sel);
    }
  };

  const applyHighlight = (color: HighlightColor) => {
    const textToMark = selectedSnippet.trim();
    if (!textToMark) return;
    onAddHighlight(entry.id, textToMark, color);
    setSelectedSnippet('');
    window.getSelection()?.removeAllRanges();
  };

  const parsedSections = useMemo(() => {
    return entry.sections.map((section) => ({
      heading: section.heading,
      paragraphs: section.paragraphs.map((p) => parseInteractiveParagraph(p, placeDB))
    }));
  }, [entry, placeDB]);

  const hasIllustrations = Boolean(entry.illustrations && entry.illustrations.length > 0);
  const hasQuestions = Boolean(
    entry.reflectionQuestions && entry.reflectionQuestions.length > 0
  );

  const wolUrl = `https://wol.jw.org/ko/wol/s/r8/lp-ko?q=${encodeURIComponent(
    entry.title
  )}`;

  return (
    <article
      onMouseUp={handleTextMouseUp}
      className="max-w-2xl mx-auto px-6 sm:px-8 py-8"
    >
      {/* Unboxed Kicker Metadata Line (Zero-pill discipline) */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C] dark:text-[#A8A29E] mb-3">
        <span className="font-medium text-[#57534E] dark:text-[#D6D3D1]">{entry.category}</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono-tabular">{entry.englishTitle}</span>
        <span aria-hidden="true">·</span>
        <span>관련 지명 {entry.relatedPlaces.length}곳</span>
        <span aria-hidden="true">·</span>
        <span>핵심 성구 {entry.keyScriptures.length}개</span>
        {entry.isUserEdited && (
          <>
            <span aria-hidden="true">·</span>
            <span className="text-[#92400E] dark:text-[#FBBF24] font-medium">직접 편집됨</span>
          </>
        )}
      </div>

      {/* Entry Title + Action Controls */}
      <header className="pb-6 border-b border-[#E5DFD3] dark:border-[#2E2A25]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-3xl sm:text-4xl font-bold font-editorial text-[#1C1917] dark:text-[#F5F5F4] tracking-tight text-balance">
            {entry.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onEditStudy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#E5DFD3] dark:border-[#3F3A34] bg-white dark:bg-[#1C1917] text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#F3EFE7] dark:hover:bg-[#262320] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              직접 추가/수정
            </button>

            <button
              type="button"
              onClick={() => setHighlighterOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                highlighterOpen
                  ? 'bg-[#FEF9C3] dark:bg-[#713F12]/50 border-[#EAB308] text-[#713F12] dark:text-[#FEF08A]'
                  : 'bg-white dark:bg-[#1C1917] border-[#E5DFD3] dark:border-[#3F3A34] text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#F3EFE7] dark:hover:bg-[#262320]'
              }`}
            >
              <Highlighter className="w-3.5 h-3.5" />
              형광펜 ({highlights.length})
            </button>

            <button
              type="button"
              onClick={() => onToggleRead(entry.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isRead
                  ? 'bg-[#ECFDF5] dark:bg-[#14532D]/40 border-[#A7F3D0] dark:border-[#166534] text-[#166534] dark:text-[#86EFAC]'
                  : 'bg-white dark:bg-[#1C1917] border-[#E5DFD3] dark:border-[#3F3A34] text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#F3EFE7] dark:hover:bg-[#262320]'
              }`}
            >
              {isRead ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  완독됨
                </>
              ) : (
                <>
                  <Circle className="w-3.5 h-3.5" />
                  완독 표시
                </>
              )}
            </button>
          </div>
        </div>

        {/* Summary Lead */}
        <p className="mt-4 text-[16px] leading-[1.75] text-[#44403C] dark:text-[#D6D3D1] font-editorial">
          {entry.summary}
        </p>

        {/* Interactive Legend Hint + WOL Link */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <BookMarked className="w-3.5 h-3.5 text-[#1E3A5F] dark:text-[#60A5FA]" />
              <span className="underline decoration-[#1E3A5F]/60 dark:decoration-[#60A5FA]/60 underline-offset-4 text-[#1E3A5F] dark:text-[#93C5FD] font-medium">
                성구 링크
              </span>
              클릭 시 성구 대조
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#92400E] dark:text-[#F59E0B]" />
              <span className="underline decoration-dotted decoration-[#92400E] dark:decoration-[#F59E0B] underline-offset-4 text-[#92400E] dark:text-[#FBBF24] font-medium">
                성경 지명
              </span>
              클릭 시 위치 지도 표시
            </span>
          </div>

          <a
            href={wolUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#1E3A5F] dark:text-[#93C5FD] hover:underline underline-offset-4 font-medium"
          >
            WOL 공식 원문 열기
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </header>

      {/* Highlighter Toolbar */}
      {(highlighterOpen || selectedSnippet) && (
        <div className="mt-5 p-3.5 bg-[#F7F4EE] dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#44403C] dark:text-[#D6D3D1]">
              {selectedSnippet
                ? `선택한 문구: “${selectedSnippet.slice(0, 42)}${selectedSnippet.length > 42 ? '…' : ''}”`
                : '본문에서 원하는 문구를 드래그로 선택한 뒤 색상을 누르세요.'}
            </span>
            {selectedSnippet && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyHighlight('yellow')}
                  className="px-2.5 py-1 text-xs rounded bg-[#FEF08A] text-[#713F12] font-medium hover:brightness-95 cursor-pointer"
                >
                  노랑
                </button>
                <button
                  type="button"
                  onClick={() => applyHighlight('green')}
                  className="px-2.5 py-1 text-xs rounded bg-[#BBF7D0] text-[#14532D] font-medium hover:brightness-95 cursor-pointer"
                >
                  초록
                </button>
                <button
                  type="button"
                  onClick={() => applyHighlight('blue')}
                  className="px-2.5 py-1 text-xs rounded bg-[#BFDBFE] text-[#1E3A8A] font-medium hover:brightness-95 cursor-pointer"
                >
                  파랑
                </button>
              </div>
            )}
          </div>

          {highlights.length > 0 && (
            <div className="pt-2 border-t border-[#E5DFD3] dark:border-[#2E2A25] space-y-1.5">
              <div className="text-[11px] font-semibold text-[#78716C] dark:text-[#A8A29E]">
                저장된 형광펜 ({highlights.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {highlights.map((hl) => (
                  <span
                    key={hl.id}
                    className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded border border-black/10 dark:border-white/10 ${HIGHLIGHT_CLASSES[hl.color]}`}
                  >
                    <span className="max-w-[200px] truncate">{hl.text}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveHighlight(entry.id, hl.id)}
                      aria-label="형광펜 삭제"
                      className="text-[#57534E] dark:text-[#D6D3D1] hover:text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Article Body */}
      <div className="mt-7 space-y-8">
        {parsedSections.map((sec, sIdx) => (
          <section key={sIdx} className="space-y-4">
            <h2 className="text-xl font-bold font-editorial text-[#1C1917] dark:text-[#F5F5F4] pb-1.5 border-b border-[#EFEAE0] dark:border-[#2E2A25]">
              {sec.heading}
            </h2>
            <div className="space-y-4">
              {sec.paragraphs.map((segments, pIdx) => (
                <p
                  key={pIdx}
                  className="text-[16px] leading-[1.85] text-[#292524] dark:text-[#E7E5E4] font-editorial"
                >
                  {segments.map((seg: TextSegment, segIdx: number) => {
                    if (seg.type === 'scripture') {
                      const isActive = activeScriptureRef === seg.ref;
                      return (
                        <button
                          key={segIdx}
                          type="button"
                          onClick={() => onClickScripture(seg.ref)}
                          title={`${seg.ref} 성구 대조 보기`}
                          className={`inline font-sans text-[15px] font-medium underline underline-offset-4 decoration-[1.5px] transition-colors cursor-pointer rounded-xs px-0.5 ${
                            isActive
                              ? 'bg-[#DBEAFE] dark:bg-[#1E3A8A]/60 text-[#1E3A5F] dark:text-[#BFDBFE] decoration-[#1E3A5F] dark:decoration-[#93C5FD]'
                              : 'text-[#1E3A5F] dark:text-[#93C5FD] decoration-[#1E3A5F]/50 dark:decoration-[#93C5FD]/50 hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A8A]/30 hover:decoration-[#1E3A5F]'
                          }`}
                        >
                          {seg.content}
                        </button>
                      );
                    }
                    if (seg.type === 'place') {
                      const isActive = activePlaceId === seg.placeId;
                      return (
                        <button
                          key={segIdx}
                          type="button"
                          onClick={() => onClickPlace(seg.placeId)}
                          title={`${seg.content} 위치 지도 보기`}
                          className={`inline font-sans text-[15px] font-semibold underline decoration-dotted underline-offset-4 decoration-[1.8px] transition-colors cursor-pointer rounded-xs px-0.5 ${
                            isActive
                              ? 'bg-[#FEF3C7] dark:bg-[#78350F]/60 text-[#92400E] dark:text-[#FDE68A] decoration-[#92400E] dark:decoration-[#FBBF24]'
                              : 'text-[#92400E] dark:text-[#FBBF24] decoration-[#92400E]/70 dark:decoration-[#FBBF24]/70 hover:bg-[#FFFBEB] dark:hover:bg-[#78350F]/30 hover:decoration-[#92400E]'
                          }`}
                        >
                          {seg.content}
                        </button>
                      );
                    }
                    return (
                      <React.Fragment key={segIdx}>
                        {renderTextWithHighlights(seg.content, highlights)}
                      </React.Fragment>
                    );
                  })}
                </p>
              ))}
            </div>
          </section>
        ))}

        {/* Personal Geo/Lang Deep Note (if user added) */}
        {entry.personalGeoLangNote && (
          <section
            aria-label="원어 및 지리 심화 메모"
            className="pt-6 border-t border-[#E5DFD3] dark:border-[#2E2A25] space-y-3"
          >
            <h2 className="text-xl font-bold font-editorial text-[#1C1917] dark:text-[#F5F5F4]">
              🧭 개인 원어 · 지리 연구 메모
            </h2>
            <div className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg p-5 text-[14.5px] leading-[1.8] text-[#44403C] dark:text-[#D6D3D1] whitespace-pre-line">
              {entry.personalGeoLangNote}
            </div>
          </section>
        )}

        {/* 💡 관련된 예와 비유 (Only rendered if data exists) */}
        {hasIllustrations && (
          <section
            aria-label="관련된 예와 비유"
            className="pt-6 border-t border-[#E5DFD3] dark:border-[#2E2A25] space-y-4"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xl font-bold font-editorial text-[#1C1917] dark:text-[#F5F5F4]">
                💡 관련된 예와 비유
              </h2>
              <span className="text-xs text-[#78716C] dark:text-[#A8A29E]">
                기억과 실천을 돕는 비유 · 성경적 예
              </span>
            </div>

            <div className="space-y-4">
              {entry.illustrations!.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2 text-xs text-[#78716C] dark:text-[#A8A29E]">
                      <span className="font-semibold text-[#92400E] dark:text-[#FBBF24]">
                        {item.type}
                      </span>
                      {item.referenceVerse && (
                        <>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={() => onClickScripture(item.referenceVerse!)}
                            className="text-[#1E3A5F] dark:text-[#93C5FD] underline underline-offset-4 hover:text-[#0F2744] dark:hover:text-[#BFDBFE] cursor-pointer font-medium"
                          >
                            {item.referenceVerse}
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-[#1C1917] dark:text-[#F5F5F4] font-editorial">
                    {item.title}
                  </h3>

                  <p className="text-[14.5px] leading-[1.75] text-[#44403C] dark:text-[#D6D3D1]">
                    {item.description}
                  </p>

                  {item.applicationPoint && (
                    <div className="pt-2 border-t border-[#EFEAE0] dark:border-[#2E2A25] text-[13px] text-[#1C1917] dark:text-[#E7E5E4]">
                      <span className="font-semibold text-[#1E3A5F] dark:text-[#93C5FD] mr-1.5">
                        적용 요점:
                      </span>
                      <span className="text-[#44403C] dark:text-[#D6D3D1]">
                        {item.applicationPoint}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 묵상과 적용 질문 (if user added) */}
        {hasQuestions && (
          <section
            aria-label="묵상과 적용 질문"
            className="pt-6 border-t border-[#E5DFD3] dark:border-[#2E2A25] space-y-3"
          >
            <h2 className="text-xl font-bold font-editorial text-[#1C1917] dark:text-[#F5F5F4]">
              ❓ 묵상과 적용 질문
            </h2>
            <ul className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg p-5 space-y-2.5 text-[14.5px] leading-relaxed text-[#292524] dark:text-[#E7E5E4]">
              {entry.reflectionQuestions!.map((q, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono-tabular text-xs font-semibold text-[#1E3A5F] dark:text-[#93C5FD] mt-1">
                    Q{idx + 1}.
                  </span>
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
};
