import React, { useRef, useState } from 'react';
import { Check, Download, FileJson, RotateCcw, Upload, X } from 'lucide-react';
import { BackupPayload, MergeSummary } from '../types/study';
import { AppStudyData } from '../utils/mergeData';

interface MergeBackupModalProps {
  isOpen: boolean;
  data: AppStudyData;
  onClose: () => void;
  onMergeBatch: (payloads: Partial<BackupPayload>[]) => MergeSummary;
  onResetDefaults: () => void;
}

const SAMPLE_MERGE_JSON: Partial<BackupPayload> = {
  version: 2,
  exportedAt: new Date().toISOString(),
  scriptureDB: {
    '시편 119:165': {
      ref: '시편 119:165',
      book: '시편',
      chapterVerse: '119:165',
      text: '당신의 법을 사랑하는 사람들에게는 풍부한 평화가 있으며, 그들을 걸려 넘어지게 할 것은 아무것도 없습니다.'
    }
  },
  placeDB: {
    '베뢰아': {
      id: '베뢰아',
      name: '베뢰아',
      englishName: 'Beroea',
      mapRegion: 'mediterranean',
      coords: { x: 148, y: 148 },
      modernRegion: '그리스 북부 베리아',
      distanceAndDirection: '데살로니가에서 남서쪽으로 약 70km',
      geographicalFeatures: '베르미온 산 동쪽 기슭의 풍부한 물이 흐르는 비옥한 경사지 도시입니다.',
      biblicalSignificance: '사도행전 17:11에 기록된 대로 말씀을 간절히 받아들이고 날마다 성경을 조사한 회중이 있던 곳입니다.'
    }
  },
  entries: [
    {
      id: 'idx-seed-3',
      linkedIndexId: 'idx-seed-3',
      title: '가브리엘',
      englishTitle: 'Gabriel',
      chosung: 'ㄱ',
      category: '성경 인물',
      summary: '여호와의 보좌 앞에 서서 중대한 예언과 메시아 탄생 소식을 전달한 충실한 천사장입니다.',
      sections: [
        {
          heading: '다니엘과 마리아에게 나타난 하늘의 사자',
          paragraphs: [
            '다니엘 9:25의 메시아 예언과 관련해 다니엘에게 이해력을 주었으며, 갈릴리 나사렛에서 마리아에게 누가복음 1:30-32의 기쁜 소식을 전했습니다.'
          ]
        }
      ],
      keyScriptures: ['다니엘 9:25', '누가복음 1:30-32'],
      relatedPlaces: ['나사렛', '바빌론'],
      originalWord: {
        language: '히브리어',
        originalScript: 'גַּבְרִיאֵל',
        koreanTranslit: '가브리엘',
        englishTranslit: 'Gavriʼel',
        basicMeaning: '"하느님의 용사", "건장한 하느님의 사람"',
        biblicalNuance: '단순한 전령을 넘어 하느님의 목적을 성취할 능력을 지닌 천사적 대표자임을 드러냅니다.'
      },
      illustrations: [
        {
          title: '왕의 친필 칙령을 전달하는 특사',
          type: '일상 비유',
          description: '가장 중대한 왕실 발표일수록 왕을 가까이 모시는 신뢰받는 특사가 직접 파견되듯, 가브리엘은 구원 역사의 핵심 전환점마다 보냄을 받았습니다.',
          applicationPoint: '여호와께서 자신의 목적을 이루시기 위해 하늘의 조직을 세밀하게 사용하심을 신뢰합니다.',
          referenceVerse: '누가복음 1:30-32'
        }
      ]
    }
  ]
};

export const MergeBackupModal: React.FC<MergeBackupModalProps> = ({
  isOpen,
  data,
  onClose,
  onMergeBatch,
  onResetDefaults
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [jsonText, setJsonText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mergeResult, setMergeResult] = useState<{ summary: MergeSummary; fileCount: number } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const handleExport = () => {
    const payload: BackupPayload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      entries: data.entries,
      scriptureDB: data.scriptureDB,
      placeDB: data.placeDB,
      personal: data.personal
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `insight-study-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const processSingleJson = (raw: string) => {
    setErrorMsg(null);
    setMergeResult(null);
    try {
      const parsed = JSON.parse(raw) as Partial<BackupPayload>;
      if (!parsed || typeof parsed !== 'object') {
        setErrorMsg('올바른 JSON 객체 형식이 아닙니다.');
        return;
      }
      const summary = onMergeBatch([parsed]);
      setMergeResult({ summary, fileCount: 1 });
    } catch {
      setErrorMsg('JSON 파싱에 실패했습니다. 문법을 확인해 주세요.');
    }
  };

  const handleFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setErrorMsg(null);
    setMergeResult(null);

    try {
      const texts = await Promise.all(files.map((f) => f.text()));
      const payloads: Partial<BackupPayload>[] = [];
      for (let i = 0; i < texts.length; i++) {
        const parsed = JSON.parse(texts[i]) as Partial<BackupPayload>;
        if (!parsed || typeof parsed !== 'object') {
          throw new Error(`${files[i].name} 파일이 올바른 JSON 객체가 아닙니다.`);
        }
        payloads.push(parsed);
      }
      if (texts.length === 1) {
        setJsonText(texts[0]);
      } else {
        setJsonText(`// ${files.length}개 JSON 파일 대량 누적 병합 완료 (${files.map((f) => f.name).join(', ')})`);
      }
      const summary = onMergeBatch(payloads);
      setMergeResult({ summary, fileCount: files.length });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'JSON 파일 파싱 중 오류가 발생했습니다. 문법을 확인해 주세요.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const activeNotesCount = Object.values(data.personal.notes).filter((v) => v.trim()).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="데이터 대량 병합 및 백업"
    >
      <div className="bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-white dark:bg-[#1C1917] border-b border-[#E5DFD3] dark:border-[#2E2A25] flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#1C1917] dark:text-[#F5F5F4] font-editorial">
              📥 데이터 대량 병합 및 백업
            </h2>
            <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-0.5">
              개인 메모·설정 보존 · 복수 JSON 파일 누적 병합(본문 · 원어 · 지명 지도 · 예와 비유 · 성구 DB)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 rounded-md text-[#78716C] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F5F5F4] hover:bg-[#F3EFE7] dark:hover:bg-[#262320] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Current Status Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg p-3">
              <div className="text-[11px] text-[#78716C] dark:text-[#A8A29E]">수록 표제어</div>
              <div className="text-lg font-bold text-[#1C1917] dark:text-[#F5F5F4] font-mono-tabular">
                {data.entries.length}개
              </div>
            </div>
            <div className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg p-3">
              <div className="text-[11px] text-[#78716C] dark:text-[#A8A29E]">로컬 성구 DB</div>
              <div className="text-lg font-bold text-[#1E3A5F] dark:text-[#93C5FD] font-mono-tabular">
                {Object.keys(data.scriptureDB).length}구절
              </div>
            </div>
            <div className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg p-3">
              <div className="text-[11px] text-[#78716C] dark:text-[#A8A29E]">지명 지도 DB</div>
              <div className="text-lg font-bold text-[#92400E] dark:text-[#FBBF24] font-mono-tabular">
                {Object.keys(data.placeDB).length}곳
              </div>
            </div>
            <div className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg p-3">
              <div className="text-[11px] text-[#78716C] dark:text-[#A8A29E]">완독 / 메모</div>
              <div className="text-lg font-bold text-[#166534] dark:text-[#86EFAC] font-mono-tabular">
                {data.personal.readIds.length} / {activeNotesCount}
              </div>
            </div>
          </div>

          {/* Section 1: Export Full Backup */}
          <div className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                전체 데이터 JSON 백업 내보내기
              </h3>
              <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-0.5">
                현재 누적된 표제어, 성구 DB, 지명 DB, 원어 정보 및 개인 연구·메모·형광펜·완독 기록을 내보냅니다.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1E3A5F] dark:bg-[#2563EB] text-white rounded-md hover:bg-[#152A45] dark:hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              JSON 백업 다운로드
            </button>
          </div>

          {/* Section 2: Import / Cumulative Batch Merge JSON */}
          <div className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                  심화 데이터 대량 누적 병합 (다중 파일 지원)
                </h3>
                <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-0.5">
                  기존 개인 메모와 직접 편집한 연구 내용은 안전하게 보존되며 새 데이터만 누적 병합됩니다.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setJsonText(JSON.stringify(SAMPLE_MERGE_JSON, null, 2))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E5DFD3] dark:border-[#3F3A34] rounded-md text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#F3EFE7] dark:hover:bg-[#262320] cursor-pointer whitespace-nowrap"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  병합 샘플 채우기
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#92400E] dark:bg-[#D97706] text-white rounded-md hover:bg-[#78350F] dark:hover:bg-[#B45309] cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  JSON 파일 선택 (복수 가능)
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".json,application/json"
                  onChange={handleFilesChange}
                  className="hidden"
                />
              </div>
            </div>

            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={7}
              placeholder='{"entries": [...], "scriptureDB": {...}, "placeDB": {...}}'
              className="w-full p-3 text-xs font-mono-tabular bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded-md text-[#1C1917] dark:text-[#E7E5E4] focus:outline-none focus:border-[#1E3A5F] dark:focus:border-[#60A5FA]"
            />

            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#78716C] dark:text-[#A8A29E]">
                여러 개의 JSON 파일을 한 번에 선택하거나 직접 붙여넣어 누적 병합할 수 있습니다.
              </span>
              <button
                type="button"
                disabled={!jsonText.trim() || jsonText.startsWith('// ')}
                onClick={() => processSingleJson(jsonText)}
                className="px-4 py-2 text-xs font-medium bg-[#1C1917] dark:bg-[#E7E5E4] text-white dark:text-[#141210] rounded-md hover:bg-[#292524] dark:hover:bg-white disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                붙여넣은 JSON 병합 실행
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-[#FEF2F2] dark:bg-[#450A0A]/40 border border-[#FECACA] dark:border-[#991B1B] rounded-md text-xs text-[#991B1B] dark:text-[#FCA5A5]">
                {errorMsg}
              </div>
            )}

            {mergeResult && (
              <div className="p-3.5 bg-[#ECFDF5] dark:bg-[#14532D]/40 border border-[#A7F3D0] dark:border-[#166534] rounded-md text-xs text-[#166534] dark:text-[#86EFAC] space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  {mergeResult.fileCount}개 파일 안전 누적 병합 완료 (기존 개인 메모 {activeNotesCount}건 보존됨)
                </div>
                <p className="font-mono-tabular">
                  신규 표제어 +{mergeResult.summary.addedEntries} · 보강 표제어 {mergeResult.summary.updatedEntries} · 신규 성구 +{mergeResult.summary.addedScriptures} · 신규 지명 +{mergeResult.summary.addedPlaces} · 개인 기록 +{mergeResult.summary.mergedNotes + mergeResult.summary.mergedHighlights + mergeResult.summary.mergedReadIds}
                </p>
              </div>
            )}
          </div>

          {/* Section 3: Factory Reset */}
          <div className="pt-2 border-t border-[#E5DFD3] dark:border-[#2E2A25] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#78716C] dark:text-[#A8A29E]">
              초기 49개 표제어 및 기본 DB 상태로 되돌려야 할 때만 사용하세요.
            </span>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#991B1B] dark:text-[#FCA5A5] border border-[#FECACA] dark:border-[#991B1B] rounded-md hover:bg-[#FEF2F2] dark:hover:bg-[#450A0A]/40 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                초기 상태로 복원
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#991B1B] dark:text-[#FCA5A5]">
                  정말 초기화할까요?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                    setMergeResult(null);
                  }}
                  className="px-3 py-1.5 text-xs font-medium bg-[#991B1B] text-white rounded-md cursor-pointer"
                >
                  확인 초기화
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 text-xs border border-[#E5DFD3] dark:border-[#3F3A34] rounded-md text-[#1C1917] dark:text-[#E7E5E4] cursor-pointer"
                >
                  취소
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
