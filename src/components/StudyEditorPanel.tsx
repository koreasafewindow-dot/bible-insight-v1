import React, { useState } from 'react';
import { Plus, Save, Trash2, X } from 'lucide-react';
import {
  IllustrationItem,
  InsightEntry,
  OriginalLanguageType,
  OriginalWordInfo
} from '../types/study';

interface StudyEditorPanelProps {
  initialEntry: InsightEntry;
  isNewFromIndex?: boolean;
  onSave: (updated: InsightEntry) => void;
  onCancel: () => void;
}

export const StudyEditorPanel: React.FC<StudyEditorPanelProps> = ({
  initialEntry,
  isNewFromIndex = false,
  onSave,
  onCancel
}) => {
  const [summary, setSummary] = useState(initialEntry.summary);
  const [sections, setSections] = useState<
    { heading: string; paragraphsText: string }[]
  >(() =>
    initialEntry.sections.length > 0
      ? initialEntry.sections.map((s) => ({
          heading: s.heading,
          paragraphsText: s.paragraphs.join('\n\n')
        }))
      : [{ heading: '핵심 연구 내용', paragraphsText: '' }]
  );
  const [keyScripturesText, setKeyScripturesText] = useState(
    initialEntry.keyScriptures.join(', ')
  );
  const [relatedPlacesText, setRelatedPlacesText] = useState(
    initialEntry.relatedPlaces.join(', ')
  );
  const [personalGeoLangNote, setPersonalGeoLangNote] = useState(
    initialEntry.personalGeoLangNote ?? ''
  );

  // Original Word toggle & fields
  const [hasOriginalWord, setHasOriginalWord] = useState(
    Boolean(initialEntry.originalWord)
  );
  const [origLang, setOrigLang] = useState<OriginalLanguageType>(
    initialEntry.originalWord?.language ?? '히브리어'
  );
  const [origScript, setOrigScript] = useState(
    initialEntry.originalWord?.originalScript ?? ''
  );
  const [origKo, setOrigKo] = useState(
    initialEntry.originalWord?.koreanTranslit ?? ''
  );
  const [origEn, setOrigEn] = useState(
    initialEntry.originalWord?.englishTranslit ?? ''
  );
  const [origMeaning, setOrigMeaning] = useState(
    initialEntry.originalWord?.basicMeaning ?? ''
  );
  const [origNuance, setOrigNuance] = useState(
    initialEntry.originalWord?.biblicalNuance ?? ''
  );

  // Illustrations
  const [illustrations, setIllustrations] = useState<IllustrationItem[]>(
    initialEntry.illustrations ?? []
  );

  // Reflection Questions
  const [questions, setQuestions] = useState<string[]>(
    initialEntry.reflectionQuestions ?? []
  );

  const handleAddSection = () => {
    setSections((prev) => [...prev, { heading: '', paragraphsText: '' }]);
  };

  const handleRemoveSection = (idx: number) => {
    setSections((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddIllustration = () => {
    setIllustrations((prev) => [
      ...prev,
      {
        title: '',
        type: '일상 비유',
        description: '',
        applicationPoint: '',
        referenceVerse: ''
      }
    ]);
  };

  const handleAddQuestion = () => {
    setQuestions((prev) => [...prev, '']);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const parsedSections = sections
      .map((s) => ({
        heading: s.heading.trim() || '연구 본문',
        paragraphs: s.paragraphsText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
      }))
      .filter((s) => s.paragraphs.length > 0);

    const parsedScriptures = keyScripturesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedPlaces = relatedPlacesText
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);

    let nextOriginalWord: OriginalWordInfo | undefined = undefined;
    if (hasOriginalWord && (origScript.trim() || origMeaning.trim())) {
      nextOriginalWord = {
        ...initialEntry.originalWord,
        language: origLang,
        originalScript: origScript.trim(),
        koreanTranslit: origKo.trim(),
        englishTranslit: origEn.trim(),
        basicMeaning: origMeaning.trim(),
        biblicalNuance: origNuance.trim()
      };
    }

    const cleanedIllustrations = illustrations
      .filter((ill) => ill.title.trim() || ill.description.trim())
      .map((ill) => ({
        ...ill,
        title: ill.title.trim() || '관련 비유',
        description: ill.description.trim(),
        applicationPoint: ill.applicationPoint.trim(),
        referenceVerse: ill.referenceVerse?.trim() || undefined
      }));

    const cleanedQuestions = questions.map((q) => q.trim()).filter(Boolean);

    const updated: InsightEntry = {
      ...initialEntry,
      summary: summary.trim() || initialEntry.summary,
      sections: parsedSections.length > 0 ? parsedSections : initialEntry.sections,
      keyScriptures: parsedScriptures,
      relatedPlaces: parsedPlaces,
      originalWord: nextOriginalWord,
      illustrations: cleanedIllustrations,
      personalGeoLangNote: personalGeoLangNote.trim() || undefined,
      reflectionQuestions: cleanedQuestions.length > 0 ? cleanedQuestions : undefined,
      isUserEdited: true,
      updatedAt: new Date().toISOString()
    };

    onSave(updated);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl mx-auto px-6 sm:px-8 py-8 space-y-6"
    >
      {/* Header */}
      <div className="pb-4 border-b border-[#E5DFD3] dark:border-[#2E2A25] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs text-[#78716C] dark:text-[#A8A29E]">
            {isNewFromIndex ? '공식 인덱스 표제어 심화 작성' : '개인 연구 내용 직접 추가 · 수정'}
          </div>
          <h1 className="text-2xl font-bold font-editorial text-[#1C1917] dark:text-[#F5F5F4] mt-0.5">
            {initialEntry.title}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E5DFD3] dark:border-[#3F3A34] rounded-md text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#F3EFE7] dark:hover:bg-[#262320] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            취소
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-[#1E3A5F] dark:bg-[#2563EB] text-white rounded-md hover:bg-[#152A45] dark:hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            연구 내용 저장
          </button>
        </div>
      </div>

      {/* 핵심 요약 */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
          핵심 요약
        </label>
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          rows={3}
          placeholder="이 표제어의 핵심 정의와 성경적 요점을 간단히 정리하세요."
          className="w-full p-3 text-sm bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#3F3A34] rounded-md text-[#1C1917] dark:text-[#E7E5E4] focus:outline-none focus:border-[#1E3A5F] dark:focus:border-[#60A5FA]"
        />
      </div>

      {/* 심화 연구 본문 섹션 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
            심화 연구 본문 (단락 사이는 빈 줄로 구분, 성구·지명 자동 링크 지원)
          </span>
          <button
            type="button"
            onClick={handleAddSection}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#F3EFE7] dark:bg-[#262320] text-[#1C1917] dark:text-[#E7E5E4] rounded hover:bg-[#E5DFD3] dark:hover:bg-[#34302B] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            소제목 추가
          </button>
        </div>

        {sections.map((sec, idx) => (
          <div
            key={idx}
            className="p-4 bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={sec.heading}
                onChange={(e) => {
                  const val = e.target.value;
                  setSections((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, heading: val } : item))
                  );
                }}
                placeholder="소제목 (예: 성경적 배경과 교훈)"
                className="flex-1 px-3 py-1.5 text-sm font-semibold bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4] focus:outline-none focus:border-[#1E3A5F]"
              />
              {sections.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveSection(idx)}
                  aria-label="소제목 삭제"
                  className="p-1.5 text-[#78716C] hover:text-[#991B1B] dark:hover:text-[#F87171] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <textarea
              value={sec.paragraphsText}
              onChange={(e) => {
                const val = e.target.value;
                setSections((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, paragraphsText: val } : item
                  )
                );
              }}
              rows={4}
              placeholder="본문 내용을 입력하세요. 예: 누가복음 13:18-19과 갈릴리의 예를 통해..."
              className="w-full p-3 text-[13.5px] leading-relaxed bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4] focus:outline-none focus:border-[#1E3A5F]"
            />
          </div>
        ))}
      </div>

      {/* 핵심 성구 & 관련 지명 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
            핵심 성구 (쉼표로 구분)
          </label>
          <input
            type="text"
            value={keyScripturesText}
            onChange={(e) => setKeyScripturesText(e.target.value)}
            placeholder="예: 시편 83:18, 누가복음 13:18-19"
            className="w-full px-3 py-2 text-xs bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#3F3A34] rounded-md text-[#1C1917] dark:text-[#E7E5E4] focus:outline-none focus:border-[#1E3A5F]"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
            관련 성경 지명 (쉼표로 구분)
          </label>
          <input
            type="text"
            value={relatedPlacesText}
            onChange={(e) => setRelatedPlacesText(e.target.value)}
            placeholder="예: 예루살렘, 갈릴리, 나사렛"
            className="w-full px-3 py-2 text-xs bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#3F3A34] rounded-md text-[#1C1917] dark:text-[#E7E5E4] focus:outline-none focus:border-[#1E3A5F]"
          />
        </div>
      </div>

      {/* 원어 / 지리 메모 */}
      <div className="p-4 bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
            원어 · 지리 심화 메모
          </span>
          <label className="inline-flex items-center gap-1.5 text-xs text-[#57534E] dark:text-[#A8A29E] cursor-pointer">
            <input
              type="checkbox"
              checked={hasOriginalWord}
              onChange={(e) => setHasOriginalWord(e.target.checked)}
              className="rounded border-[#D6CEBE]"
            />
            우측 원어 카드 정보 편집 포함
          </label>
        </div>

        <textarea
          value={personalGeoLangNote}
          onChange={(e) => setPersonalGeoLangNote(e.target.value)}
          rows={3}
          placeholder="직접 조사한 히브리어·그리스어 어원, 지리적 거리/기후 배경, 역사적 연대 메모를 적으세요."
          className="w-full p-2.5 text-xs leading-relaxed bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4] focus:outline-none focus:border-[#1E3A5F]"
        />

        {hasOriginalWord && (
          <div className="pt-2 border-t border-[#EFEAE0] dark:border-[#2E2A25] grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div>
              <label className="block text-[11px] text-[#78716C] dark:text-[#A8A29E] mb-1">
                언어 구분
              </label>
              <select
                value={origLang}
                onChange={(e) => setOrigLang(e.target.value as OriginalLanguageType)}
                className="w-full px-2.5 py-1.5 bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4]"
              >
                <option value="히브리어">히브리어</option>
                <option value="그리스어">그리스어</option>
                <option value="아람어">아람어</option>
                <option value="히브리어 / 그리스어">히브리어 / 그리스어</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#78716C] dark:text-[#A8A29E] mb-1">
                원어 표기
              </label>
              <input
                type="text"
                value={origScript}
                onChange={(e) => setOrigScript(e.target.value)}
                placeholder="예: ἀγάπη"
                className="w-full px-2.5 py-1.5 bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#78716C] dark:text-[#A8A29E] mb-1">
                한국어 음역
              </label>
              <input
                type="text"
                value={origKo}
                onChange={(e) => setOrigKo(e.target.value)}
                placeholder="예: 아가페"
                className="w-full px-2.5 py-1.5 bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#78716C] dark:text-[#A8A29E] mb-1">
                영문 음역
              </label>
              <input
                type="text"
                value={origEn}
                onChange={(e) => setOrigEn(e.target.value)}
                placeholder="예: agapē"
                className="w-full px-2.5 py-1.5 bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-[#78716C] dark:text-[#A8A29E] mb-1">
                기본 의미
              </label>
              <input
                type="text"
                value={origMeaning}
                onChange={(e) => setOrigMeaning(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-[#78716C] dark:text-[#A8A29E] mb-1">
                성경적 뉘앙스
              </label>
              <textarea
                value={origNuance}
                onChange={(e) => setOrigNuance(e.target.value)}
                rows={2}
                className="w-full px-2.5 py-1.5 bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4]"
              />
            </div>
          </div>
        )}
      </div>

      {/* 관련된 예와 비유 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
            💡 관련된 예와 비유 ({illustrations.length})
          </span>
          <button
            type="button"
            onClick={handleAddIllustration}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#F3EFE7] dark:bg-[#262320] text-[#1C1917] dark:text-[#E7E5E4] rounded hover:bg-[#E5DFD3] dark:hover:bg-[#34302B] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            예/비유 추가
          </button>
        </div>

        {illustrations.map((ill, idx) => (
          <div
            key={idx}
            className="p-4 bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg space-y-2.5 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <select
                value={ill.type}
                onChange={(e) => {
                  const val = e.target.value as IllustrationItem['type'];
                  setIllustrations((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, type: val } : item))
                  );
                }}
                className="px-2 py-1 bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4]"
              >
                <option value="일상 비유">일상 비유</option>
                <option value="성경적 예">성경적 예</option>
                <option value="역사적 배경">역사적 배경</option>
              </select>
              <input
                type="text"
                value={ill.referenceVerse ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setIllustrations((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, referenceVerse: val } : item
                    )
                  );
                }}
                placeholder="관련 성구 (선택)"
                className="flex-1 px-2.5 py-1 bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4]"
              />
              <button
                type="button"
                onClick={() =>
                  setIllustrations((prev) => prev.filter((_, i) => i !== idx))
                }
                aria-label="예 삭제"
                className="p-1 text-[#78716C] hover:text-[#991B1B] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <input
              type="text"
              value={ill.title}
              onChange={(e) => {
                const val = e.target.value;
                setIllustrations((prev) =>
                  prev.map((item, i) => (i === idx ? { ...item, title: val } : item))
                );
              }}
              placeholder="비유 제목"
              className="w-full px-2.5 py-1.5 font-semibold bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4]"
            />
            <textarea
              value={ill.description}
              onChange={(e) => {
                const val = e.target.value;
                setIllustrations((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, description: val } : item
                  )
                );
              }}
              rows={2}
              placeholder="비유 설명"
              className="w-full px-2.5 py-1.5 bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4]"
            />
            <input
              type="text"
              value={ill.applicationPoint}
              onChange={(e) => {
                const val = e.target.value;
                setIllustrations((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, applicationPoint: val } : item
                  )
                );
              }}
              placeholder="적용 요점"
              className="w-full px-2.5 py-1.5 bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4]"
            />
          </div>
        ))}
      </div>

      {/* 묵상 질문 */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
            ❓ 묵상과 적용 질문 ({questions.length})
          </span>
          <button
            type="button"
            onClick={handleAddQuestion}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#F3EFE7] dark:bg-[#262320] text-[#1C1917] dark:text-[#E7E5E4] rounded hover:bg-[#E5DFD3] dark:hover:bg-[#34302B] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            묵상 질문 추가
          </button>
        </div>

        {questions.map((q, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              type="text"
              value={q}
              onChange={(e) => {
                const val = e.target.value;
                setQuestions((prev) => prev.map((item, i) => (i === idx ? val : item)));
              }}
              placeholder="예: 이 교훈을 오늘 나의 가정이나 봉사에 어떻게 적용할 수 있을까?"
              className="flex-1 px-3 py-2 text-xs bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#3F3A34] rounded text-[#1C1917] dark:text-[#E7E5E4]"
            />
            <button
              type="button"
              onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== idx))}
              aria-label="질문 삭제"
              className="p-1.5 text-[#78716C] hover:text-[#991B1B] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </form>
  );
};
