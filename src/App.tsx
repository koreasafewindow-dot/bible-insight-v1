import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  Edit3,
  ExternalLink,
  Library,
  Moon,
  NotebookPen,
  Search,
  StickyNote,
  Sun
} from 'lucide-react';
import { INITIAL_ENTRIES } from './data/entries';
import { OFFICIAL_INSIGHT_INDEX } from './data/officialIndex';
import { findPlaceByText, INITIAL_PLACE_DB } from './data/places';
import { INITIAL_SCRIPTURE_DB } from './data/scriptures';
import {
  BackupPayload,
  HighlightColor,
  InsightEntry,
  MergeSummary,
  OfficialIndexItem,
  PersonalStudyState,
  PlaceInfo,
  ScriptureVerse
} from './types/study';
import { AppStudyData, mergeBackupPayload } from './utils/mergeData';
import { BiblicalMapCard } from './components/BiblicalMapCard';
import { MergeBackupModal } from './components/MergeBackupModal';
import { OriginalLanguageCard } from './components/OriginalLanguageCard';
import { ReadingCanvas } from './components/ReadingCanvas';
import { ScriptureLookupCard } from './components/ScriptureLookupCard';
import { StudyEditorPanel } from './components/StudyEditorPanel';

const STORAGE_KEYS = {
  entries: 'insight_study_v2_entries',
  scriptures: 'insight_study_v2_scriptures',
  places: 'insight_study_v2_places',
  personal: 'insight_study_v2_personal',
  theme: 'insight_study_v2_theme'
};

const DEFAULT_PERSONAL_STATE: PersonalStudyState = {
  notes: {},
  highlights: {},
  readIds: []
};

type NavMode = 'entries' | 'index' | 'read' | 'notes';
type RightPanelFocus = 'all' | 'scripture' | 'place' | 'language';
type ThemeMode = 'light' | 'dark';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export default function App() {
  // Theme Mode (persisted in localStorage)
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Core Databases (persisted in localStorage)
  const [entries, setEntries] = useState<InsightEntry[]>(() =>
    loadFromStorage<InsightEntry[]>(STORAGE_KEYS.entries, INITIAL_ENTRIES)
  );
  const [scriptureDB, setScriptureDB] = useState<
  Record<string, ScriptureVerse>
>(() => {
  const saved = loadFromStorage<
    Record<string, ScriptureVerse>
  >(
    STORAGE_KEYS.scriptures,
    INITIAL_SCRIPTURE_DB
  );

  const ref = '마태복음 6:9-10';
  const existing = saved[ref];

  if (!existing) return saved;

  const oldText = '당신의 이름이 거룩해지게 하십시오.';
  const newText = '아버지의 이름이 거룩해지게 하십시오.';

  if (!existing.text.includes(oldText)) return saved;

  return {
    ...saved,
    [ref]: {
      ...existing,
      text: existing.text.replace(oldText, newText)
    }
  };
});
  const [placeDB, setPlaceDB] = useState<Record<string, PlaceInfo>>(() =>
    loadFromStorage<Record<string, PlaceInfo>>(STORAGE_KEYS.places, INITIAL_PLACE_DB)
  );
  const [personal, setPersonal] = useState<PersonalStudyState>(() =>
    loadFromStorage<PersonalStudyState>(STORAGE_KEYS.personal, DEFAULT_PERSONAL_STATE)
  );

  // Sync changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(entries));
    } catch {
      // Ignore quota errors
    }
  }, [entries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.scriptures, JSON.stringify(scriptureDB));
    } catch {
      // Ignore
    }
  }, [scriptureDB]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.places, JSON.stringify(placeDB));
    } catch {
      // Ignore
    }
  }, [placeDB]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.personal, JSON.stringify(personal));
    } catch {
      // Ignore
    }
  }, [personal]);

  // Navigation & Selection State
  const [navMode, setNavMode] = useState<NavMode>('entries');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChosung, setSelectedChosung] = useState<string>('전체');
  const [indexVisibleLimit, setIndexVisibleLimit] = useState(120);

  const [selectedEntryId, setSelectedEntryId] = useState<string>('kingdom-of-god');
  const [selectedIndexItem, setSelectedIndexItem] = useState<OfficialIndexItem | null>(null);
  const [isEditingStudy, setIsEditingStudy] = useState(false);

  // Right Panel Context State
  const [rightFocus, setRightFocus] = useState<RightPanelFocus>('all');
  const [lastClickedTool, setLastClickedTool] = useState<'scripture' | 'place'>('scripture');
  const [activeScriptureRef, setActiveScriptureRef] = useState<string | null>('누가복음 13:18-19');
  const [activePlaceId, setActivePlaceId] = useState<string | null>('갈릴리');
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);

  const rightPanelRef = useRef<HTMLDivElement>(null);
  const mapSectionRef = useRef<HTMLDivElement>(null);
  const scriptureSectionRef = useRef<HTMLDivElement>(null);

  // Active full entry
  const activeEntry = useMemo(
    () => entries.find((e) => e.id === selectedEntryId) ?? entries[0],
    [entries, selectedEntryId]
  );

  // Sync default scripture/place when switching entry
  const handleSelectEntry = (entryId: string) => {
    const target = entries.find((e) => e.id === entryId);
    setSelectedEntryId(entryId);
    setSelectedIndexItem(null);
    setIsEditingStudy(false);
    if (target) {
      setActiveScriptureRef(target.keyScriptures[0] ?? null);
      setActivePlaceId(target.relatedPlaces[0] ?? null);
    }
  };

  // Filtered full entries list
  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (navMode === 'read' && !personal.readIds.includes(entry.id)) return false;
      if (navMode === 'notes' && !(personal.notes[entry.id]?.trim())) return false;
      if (selectedChosung !== '전체' && entry.chosung !== selectedChosung) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.englishTitle.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [entries, navMode, personal.readIds, personal.notes, searchQuery, selectedChosung]);

  // Official 2,408 index dynamically linked with both initial and user-added/merged entries
  const officialIndexItems = useMemo(() => {
    const byId = new Map(entries.map((e) => [e.id, e]));
    const byLinkedIndex = new Map(
      entries.filter((e) => e.linkedIndexId).map((e) => [e.linkedIndexId!, e])
    );
    const byTitle = new Map(entries.map((e) => [e.title, e]));

    const linkedIdsUsed = new Set<string>();
    const resolvedOfficial = OFFICIAL_INSIGHT_INDEX.map((item) => {
      const matched =
        (item.linkedEntryId ? byId.get(item.linkedEntryId) : undefined) ??
        byLinkedIndex.get(item.id) ??
        byTitle.get(item.term);

      if (matched) {
        linkedIdsUsed.add(matched.id);
        return {
          ...item,
          linkedEntryId: matched.id
        };
      }
      return item;
    });

    const extraItems: OfficialIndexItem[] = entries
      .filter((e) => !linkedIdsUsed.has(e.id))
      .map((e) => ({
        id: `idx-custom-${e.id}`,
        term: e.title,
        englishTerm: e.englishTitle,
        chosung: e.chosung || 'ㅇ',
        category: e.category,
        volumeRef: e.isUserEdited ? '직접 작성 표제어' : '사용자 병합 표제어',
        linkedEntryId: e.id
      }));

    return [...resolvedOfficial, ...extraItems];
  }, [entries]);

  const filteredIndex = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return officialIndexItems.filter((item) => {
      if (selectedChosung !== '전체' && item.chosung !== selectedChosung) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.englishTerm.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [officialIndexItems, searchQuery, selectedChosung]);

  // Also surface unlinked 2,408 index matches when searching inside default 'entries' tab
  const quickSearchIndexMatches = useMemo(() => {
    const q = searchQuery.trim();
    if (!q || navMode !== 'entries') return [];
    return filteredIndex.filter((item) => !item.linkedEntryId).slice(0, 30);
  }, [filteredIndex, navMode, searchQuery]);

  // Handlers for body clicks
  const handleClickScripture = (ref: string) => {
    setActiveScriptureRef(ref);
    setLastClickedTool('scripture');
    if (rightFocus === 'place' || rightFocus === 'language') {
      setRightFocus('scripture');
    }
    scriptureSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleClickPlace = (placeId: string) => {
    const resolved = placeDB[placeId] ?? findPlaceByText(placeId, placeDB);
    if (resolved) {
      setActivePlaceId(resolved.id);
    } else {
      setActivePlaceId(placeId);
    }
    setLastClickedTool('place');
    if (rightFocus === 'scripture' || rightFocus === 'language') {
      setRightFocus('place');
    }
    mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  // Personal study actions
  const handleToggleRead = (entryId: string) => {
    setPersonal((prev) => {
      const exists = prev.readIds.includes(entryId);
      return {
        ...prev,
        readIds: exists
          ? prev.readIds.filter((id) => id !== entryId)
          : [...prev.readIds, entryId]
      };
    });
  };

  const handleUpdateNote = (entryId: string, text: string) => {
    setPersonal((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [entryId]: text
      }
    }));
  };

  const handleAddHighlight = (entryId: string, text: string, color: HighlightColor) => {
    setPersonal((prev) => {
      const currentList = prev.highlights[entryId] ?? [];
      if (currentList.some((h) => h.text === text && h.color === color)) {
        return prev;
      }
      return {
        ...prev,
        highlights: {
          ...prev.highlights,
          [entryId]: [
            ...currentList,
            {
              id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              entryId,
              text,
              color,
              createdAt: new Date().toISOString()
            }
          ]
        }
      };
    });
  };

  const handleRemoveHighlight = (entryId: string, highlightId: string) => {
    setPersonal((prev) => ({
      ...prev,
      highlights: {
        ...prev.highlights,
        [entryId]: (prev.highlights[entryId] ?? []).filter((h) => h.id !== highlightId)
      }
    }));
  };

  // Direct Personal Study Content Save
  const handleSaveEditedEntry = (updated: InsightEntry) => {
    setEntries((prev) => {
      const exists = prev.some((e) => e.id === updated.id);
      if (exists) {
        return prev.map((e) => (e.id === updated.id ? updated : e));
      }
      return [updated, ...prev];
    });

    if (selectedIndexItem) {
      const legacyIndexNoteKey = `index:${selectedIndexItem.id}`;
      const existingIndexNote = personal.notes[legacyIndexNoteKey];
      if (existingIndexNote && !personal.notes[updated.id]) {
        setPersonal((prev) => ({
          ...prev,
          notes: {
            ...prev.notes,
            [updated.id]: existingIndexNote
          }
        }));
      }
    }

    setSelectedEntryId(updated.id);
    setSelectedIndexItem(null);
    setIsEditingStudy(false);
    if (updated.keyScriptures.length > 0) {
      setActiveScriptureRef(updated.keyScriptures[0]);
    }
    if (updated.relatedPlaces.length > 0) {
      setActivePlaceId(updated.relatedPlaces[0]);
    }
  };

  // Cumulative Batch JSON Merge / Reset
  const handleMergeBatch = (payloads: Partial<BackupPayload>[]): MergeSummary => {
    let running: AppStudyData = {
      entries,
      scriptureDB,
      placeDB,
      personal
    };
    const totalSummary: MergeSummary = {
      addedEntries: 0,
      updatedEntries: 0,
      addedScriptures: 0,
      addedPlaces: 0,
      mergedNotes: 0,
      mergedHighlights: 0,
      mergedReadIds: 0
    };

    for (const payload of payloads) {
      const { next, summary } = mergeBackupPayload(running, payload);
      running = next;
      totalSummary.addedEntries += summary.addedEntries;
      totalSummary.updatedEntries += summary.updatedEntries;
      totalSummary.addedScriptures += summary.addedScriptures;
      totalSummary.addedPlaces += summary.addedPlaces;
      totalSummary.mergedNotes += summary.mergedNotes;
      totalSummary.mergedHighlights += summary.mergedHighlights;
      totalSummary.mergedReadIds += summary.mergedReadIds;
    }

    setEntries(running.entries);
    setScriptureDB(running.scriptureDB);
    setPlaceDB(running.placeDB);
    setPersonal(running.personal);
    return totalSummary;
  };

  const handleResetDefaults = () => {
    setEntries(INITIAL_ENTRIES);
    setScriptureDB(INITIAL_SCRIPTURE_DB);
    setPlaceDB(INITIAL_PLACE_DB);
    setPersonal(DEFAULT_PERSONAL_STATE);
    setSelectedEntryId('kingdom-of-god');
    setSelectedIndexItem(null);
    setIsEditingStudy(false);
    setActiveScriptureRef('누가복음 13:18-19');
    setActivePlaceId('갈릴리');
  };

  // Draft entry passed into StudyEditorPanel (supports both existing entries & 2,408 index-only items)
  const editorInitialEntry: InsightEntry = useMemo(() => {
    if (selectedIndexItem) {
      return {
        id: selectedIndexItem.id,
        linkedIndexId: selectedIndexItem.id,
        title: selectedIndexItem.term,
        englishTitle: selectedIndexItem.englishTerm,
        chosung: selectedIndexItem.chosung,
        category: selectedIndexItem.category,
        summary: '',
        sections: [{ heading: '핵심 연구 내용', paragraphs: [] }],
        keyScriptures: [],
        relatedPlaces: [],
        illustrations: []
      };
    }
    return activeEntry;
  }, [activeEntry, selectedIndexItem]);

  // Resolved places for active entry
  const activeEntryPlaces = useMemo(() => {
    if (!activeEntry || selectedIndexItem) return [];
    return activeEntry.relatedPlaces
      .map((name) => placeDB[name] ?? findPlaceByText(name, placeDB))
      .filter((p): p is PlaceInfo => Boolean(p));
  }, [activeEntry, placeDB, selectedIndexItem]);

  const allPlacesList = useMemo(() => Object.values(placeDB), [placeDB]);
  const activePlaceObj = useMemo(() => {
    if (!activePlaceId) return activeEntryPlaces[0] ?? null;
    return placeDB[activePlaceId] ?? findPlaceByText(activePlaceId, placeDB) ?? null;
  }, [activePlaceId, activeEntryPlaces, placeDB]);

  const chosungButtons = ['전체', 'ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

  const activeNoteKey = selectedIndexItem ? `index:${selectedIndexItem.id}` : activeEntry.id;
  const activeNoteText = personal.notes[activeNoteKey] ?? '';

  const readRatePercent = Math.round((personal.readIds.length / Math.max(1, entries.length)) * 100);
  const indexWolUrl = selectedIndexItem
    ? `https://wol.jw.org/ko/wol/s/r8/lp-ko?q=${encodeURIComponent(selectedIndexItem.term)}`
    : '';

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] dark:bg-[#141210] text-[#1C1917] dark:text-[#E7E5E4] transition-colors">
      {/* Top Navigation Bar — Clean 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#1C1917]/95 backdrop-blur-sm border-b border-[#E5DFD3] dark:border-[#2E2A25] px-4 lg:px-6 h-14 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Title */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setNavMode('entries');
            setSelectedIndexItem(null);
            setIsEditingStudy(false);
          }}
          className="text-lg font-bold font-editorial tracking-tight text-[#1C1917] dark:text-[#F5F5F4] whitespace-nowrap shrink-0"
        >
          성경 통찰 연구서
        </a>

        {/* Zone 2: 4 Single-line Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E] dark:text-[#A8A29E]">
          <button
            type="button"
            onClick={() => {
              setNavMode('entries');
              setSelectedIndexItem(null);
              setIsEditingStudy(false);
            }}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              navMode === 'entries'
                ? 'border-[#1E3A5F] dark:border-[#60A5FA] text-[#1C1917] dark:text-[#F5F5F4] font-semibold'
                : 'border-transparent hover:text-[#1C1917] dark:hover:text-[#F5F5F4]'
            }`}
          >
            수록 표제어 ({entries.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setNavMode('index');
              setIsEditingStudy(false);
            }}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              navMode === 'index'
                ? 'border-[#1E3A5F] dark:border-[#60A5FA] text-[#1C1917] dark:text-[#F5F5F4] font-semibold'
                : 'border-transparent hover:text-[#1C1917] dark:hover:text-[#F5F5F4]'
            }`}
          >
            공식 인덱스 ({officialIndexItems.length.toLocaleString()})
          </button>
          <button
            type="button"
            onClick={() => {
              setNavMode('read');
              setSelectedIndexItem(null);
              setIsEditingStudy(false);
            }}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              navMode === 'read'
                ? 'border-[#1E3A5F] dark:border-[#60A5FA] text-[#1C1917] dark:text-[#F5F5F4] font-semibold'
                : 'border-transparent hover:text-[#1C1917] dark:hover:text-[#F5F5F4]'
            }`}
          >
            완독 기록 ({personal.readIds.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setNavMode('notes');
              setSelectedIndexItem(null);
              setIsEditingStudy(false);
            }}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              navMode === 'notes'
                ? 'border-[#1E3A5F] dark:border-[#60A5FA] text-[#1C1917] dark:text-[#F5F5F4] font-semibold'
                : 'border-transparent hover:text-[#1C1917] dark:hover:text-[#F5F5F4]'
            }`}
          >
            개인 메모 ({Object.values(personal.notes).filter((v) => v.trim()).length})
          </button>
        </nav>

        {/* Zone 3: Theme Toggle + Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            aria-label={theme === 'dark' ? '주간 모드로 전환' : '야간 모드로 전환'}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E5DFD3] dark:border-[#3F3A34] bg-[#F7F4EE] dark:bg-[#262320] text-[#44403C] dark:text-[#E7E5E4] rounded-md hover:bg-[#EFEAE0] dark:hover:bg-[#34302B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span className="hidden sm:inline">주간 모드</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#1E3A5F]" />
                <span className="hidden sm:inline">야간 모드</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsMergeModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1E3A5F] dark:bg-[#2563EB] rounded-md hover:bg-[#152A45] dark:hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            📥 병합/백업
          </button>
        </div>
      </header>

      {/* Mobile Nav Strip */}
      <div className="md:hidden border-b border-[#E5DFD3] dark:border-[#2E2A25] bg-[#F7F4EE] dark:bg-[#181512] px-4 py-2 flex items-center gap-2 overflow-x-auto">
        {(
          [
            ['entries', `표제어 (${entries.length})`],
            ['index', `공식 인덱스 (${officialIndexItems.length.toLocaleString()})`],
            ['read', `완독 (${personal.readIds.length})`],
            ['notes', '메모']
          ] as [NavMode, string][]
        ).map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            onClick={() => {
              setNavMode(mode);
              setIsEditingStudy(false);
              if (mode !== 'index') setSelectedIndexItem(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              navMode === mode
                ? 'bg-white dark:bg-[#262320] text-[#1C1917] dark:text-[#F5F5F4] shadow-xs border border-[#E5DFD3] dark:border-[#3F3A34]'
                : 'text-[#57534E] dark:text-[#A8A29E]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Main 3-Column Study Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)_390px] max-w-[1600px] w-full mx-auto">
        {/* LEFT SIDEBAR: Index & Search */}
        <aside className="border-b lg:border-b-0 lg:border-r border-[#E5DFD3] dark:border-[#2E2A25] bg-[#F7F4EE] dark:bg-[#181512] flex flex-col lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14">
          {/* Search & Read Progress */}
          <div className="p-4 border-b border-[#E5DFD3] dark:border-[#2E2A25] space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#78716C] dark:text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIndexVisibleLimit(120);
                }}
                placeholder={
                  navMode === 'index'
                    ? '2,408개 공식 인덱스 검색...'
                    : '표제어 · 공식 색인 · 내용 검색...'
                }
                className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#3F3A34] rounded-md text-[#1C1917] dark:text-[#E7E5E4] placeholder:text-[#78716C] dark:placeholder:text-[#78716C] focus:outline-none focus:border-[#1E3A5F] dark:focus:border-[#60A5FA]"
              />
            </div>

            {/* Chosung Index Strip */}
            <div className="flex flex-wrap gap-1">
              {chosungButtons.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    setSelectedChosung(ch);
                    setIndexVisibleLimit(120);
                  }}
                  className={`px-1.5 py-0.5 text-[11px] rounded transition-colors cursor-pointer ${
                    selectedChosung === ch
                      ? 'bg-[#1E3A5F] dark:bg-[#2563EB] text-white font-semibold'
                      : 'bg-white/80 dark:bg-[#262320] text-[#57534E] dark:text-[#A8A29E] hover:bg-[#E5DFD3] dark:hover:bg-[#34302B]'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>

            {/* Compact Progress Meter */}
            <div className="pt-1 flex items-center justify-between text-[11px] text-[#57534E] dark:text-[#A8A29E]">
              <span>완독 진행률</span>
              <span className="font-mono-tabular font-semibold text-[#166534] dark:text-[#86EFAC]">
                {personal.readIds.length} / {entries.length} ({readRatePercent}%)
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#E5DFD3] dark:bg-[#2E2A25] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#166534] dark:bg-[#22C55E] transition-all duration-200"
                style={{ width: `${readRatePercent}%` }}
              />
            </div>
          </div>

          {/* Scrollable List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#EAE4D7] dark:divide-[#262320] max-h-72 lg:max-h-none">
            {navMode === 'index' ? (
              <>
                <div className="px-4 py-2 bg-[#EFEAE0] dark:bg-[#1F1C18] text-[11px] text-[#57534E] dark:text-[#A8A29E] flex items-center justify-between font-mono-tabular">
                  <span>공식 통찰 인덱스</span>
                  <span>{filteredIndex.length.toLocaleString()}건</span>
                </div>
                {filteredIndex.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#78716C] dark:text-[#A8A29E] space-y-2">
                    <p>일치하는 공식 색인 표제어가 없습니다.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedChosung('전체');
                      }}
                      className="text-[#1E3A5F] dark:text-[#93C5FD] underline cursor-pointer"
                    >
                      검색 필터 초기화
                    </button>
                  </div>
                ) : (
                  filteredIndex.slice(0, indexVisibleLimit).map((item) => {
                    const hasFull = Boolean(item.linkedEntryId);
                    const isActive =
                      (hasFull && !selectedIndexItem && item.linkedEntryId === activeEntry.id) ||
                      selectedIndexItem?.id === item.id;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (item.linkedEntryId) {
                            handleSelectEntry(item.linkedEntryId);
                          } else {
                            setSelectedIndexItem(item);
                            setIsEditingStudy(false);
                          }
                        }}
                        className={`w-full text-left px-4 py-2.5 transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                          isActive
                            ? 'bg-white dark:bg-[#262320]'
                            : 'hover:bg-[#EFEAE0]/60 dark:hover:bg-[#221E1A]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[13px] truncate ${
                                isActive
                                  ? 'font-bold text-[#1E3A5F] dark:text-[#93C5FD]'
                                  : hasFull
                                  ? 'font-semibold text-[#1C1917] dark:text-[#F5F5F4]'
                                  : 'font-normal text-[#44403C] dark:text-[#D6D3D1]'
                              }`}
                            >
                              {item.term}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#78716C] dark:text-[#A8A29E] truncate mt-0.5">
                            {item.category} · {hasFull ? '전문 수록' : item.volumeRef}
                          </div>
                        </div>
                        {hasFull && (
                          <ChevronRight className="w-3.5 h-3.5 text-[#1E3A5F] dark:text-[#93C5FD] shrink-0" />
                        )}
                      </button>
                    );
                  })
                )}
                {filteredIndex.length > indexVisibleLimit && (
                  <div className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => setIndexVisibleLimit((n) => n + 150)}
                      className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-[#262320] border border-[#E5DFD3] dark:border-[#3F3A34] rounded-md text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#EFEAE0] dark:hover:bg-[#34302B] cursor-pointer"
                    >
                      더 보기 ({filteredIndex.length - indexVisibleLimit}개 남음)
                    </button>
                  </div>
                )}
              </>
            ) : filteredEntries.length === 0 && quickSearchIndexMatches.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#78716C] dark:text-[#A8A29E] space-y-2">
                <p>조건에 맞는 표제어가 없습니다.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedChosung('전체');
                    setNavMode('entries');
                  }}
                  className="text-[#1E3A5F] dark:text-[#93C5FD] underline cursor-pointer"
                >
                  전체 표제어 보기
                </button>
              </div>
            ) : (
              <>
                {filteredEntries.map((entry) => {
                  const isSelected = !selectedIndexItem && entry.id === activeEntry.id;
                  const isEntryRead = personal.readIds.includes(entry.id);
                  const hasNote = Boolean(personal.notes[entry.id]?.trim());
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => handleSelectEntry(entry.id)}
                      className={`w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-white dark:bg-[#262320]'
                          : 'hover:bg-[#EFEAE0]/60 dark:hover:bg-[#221E1A]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-sm truncate ${
                              isSelected
                                ? 'font-bold text-[#1E3A5F] dark:text-[#93C5FD]'
                                : 'font-medium text-[#1C1917] dark:text-[#F5F5F4]'
                            }`}
                          >
                            {entry.title}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#78716C] dark:text-[#A8A29E] mt-0.5 truncate">
                          {entry.category} · {entry.englishTitle}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                        {entry.isUserEdited && (
                          <Edit3
                            className="w-3 h-3 text-[#92400E] dark:text-[#FBBF24]"
                            aria-label="직접 편집됨"
                          />
                        )}
                        {hasNote && (
                          <StickyNote
                            className="w-3.5 h-3.5 text-[#92400E] dark:text-[#FBBF24]"
                            aria-label="개인 메모 있음"
                          />
                        )}
                        {isEntryRead && (
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-[#166534] dark:text-[#4ADE80]"
                            aria-label="완독됨"
                          />
                        )}
                      </div>
                    </button>
                  );
                })}

                {/* Unified 2,408 index matches during search in entries view */}
                {quickSearchIndexMatches.length > 0 && (
                  <>
                    <div className="px-4 py-2 bg-[#EFEAE0] dark:bg-[#1F1C18] text-[11px] text-[#57534E] dark:text-[#A8A29E] flex items-center justify-between">
                      <span>공식 2,408 인덱스 검색 결과</span>
                      <button
                        type="button"
                        onClick={() => setNavMode('index')}
                        className="text-[#1E3A5F] dark:text-[#93C5FD] underline cursor-pointer"
                      >
                        전체 보기
                      </button>
                    </div>
                    {quickSearchIndexMatches.map((item) => {
                      const isActive = selectedIndexItem?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSelectedIndexItem(item);
                            setIsEditingStudy(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                            isActive
                              ? 'bg-white dark:bg-[#262320]'
                              : 'hover:bg-[#EFEAE0]/60 dark:hover:bg-[#221E1A]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div
                              className={`text-[13px] truncate ${
                                isActive
                                  ? 'font-bold text-[#1E3A5F] dark:text-[#93C5FD]'
                                  : 'text-[#44403C] dark:text-[#D6D3D1]'
                              }`}
                            >
                              {item.term}
                            </div>
                            <div className="text-[11px] text-[#78716C] dark:text-[#A8A29E] truncate mt-0.5">
                              {item.category} · {item.volumeRef}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </>
                )}
              </>
            )}
          </div>
        </aside>

        {/* CENTER PANE: Editorial Reading Area or Study Editor */}
        <main className="min-w-0 bg-[#FBF9F5] dark:bg-[#141210]">
          {isEditingStudy ? (
            <StudyEditorPanel
              key={editorInitialEntry.id}
              initialEntry={editorInitialEntry}
              isNewFromIndex={Boolean(selectedIndexItem)}
              onSave={handleSaveEditedEntry}
              onCancel={() => setIsEditingStudy(false)}
            />
          ) : selectedIndexItem ? (
            <div className="max-w-2xl mx-auto px-6 sm:px-8 py-10 space-y-6">
              <div className="text-xs text-[#78716C] dark:text-[#A8A29E] flex items-center gap-2">
                <span>공식 통찰 인덱스</span>
                <span aria-hidden="true">·</span>
                <span>{selectedIndexItem.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{selectedIndexItem.volumeRef}</span>
              </div>

              <div className="pb-5 border-b border-[#E5DFD3] dark:border-[#2E2A25]">
                <h1 className="text-3xl font-bold font-editorial text-[#1C1917] dark:text-[#F5F5F4]">
                  {selectedIndexItem.term}
                </h1>
                <p className="text-sm text-[#78716C] dark:text-[#A8A29E] mt-1 font-mono-tabular">
                  {selectedIndexItem.englishTerm}
                </p>
              </div>

              <div className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg p-6 space-y-4 text-sm leading-relaxed text-[#44403C] dark:text-[#D6D3D1]">
                <div className="flex items-center gap-2 font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                  <Library className="w-4 h-4 text-[#1E3A5F] dark:text-[#93C5FD]" />
                  <span>공식 《성경 통찰》 인덱스 표제어</span>
                </div>
                <p>
                  <strong>‘{selectedIndexItem.term}’</strong> 항목은 2,408개 공식 《성경 통찰》 색인에 수록된 표제어입니다.
                  아래 버튼을 눌러 <strong>개인 연구 내용(핵심 요약, 본문, 원어·지리 메모, 예와 비유, 묵상 질문)</strong>을 직접 작성하거나,
                  상단 <strong>‘📥 병합/백업’</strong>으로 심화 JSON 데이터를 병합하면 정식 연구 화면으로 즉시 열람할 수 있습니다.
                </p>
                <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">
                  공식 워치타워 온라인 라이브러리(WOL)에서 원문을 바로 찾아보면서 오른쪽 패널에 개인 메모를 기록할 수도 있습니다.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsEditingStudy(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#1E3A5F] dark:bg-[#2563EB] text-white rounded-md hover:bg-[#152A45] dark:hover:bg-[#1D4ED8] transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    개인 연구 내용 직접 추가/수정
                  </button>

                  <a
                    href={indexWolUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#E5DFD3] dark:border-[#3F3A34] bg-[#F7F4EE] dark:bg-[#262320] text-[#1C1917] dark:text-[#F5F5F4] rounded-md hover:bg-[#EFEAE0] dark:hover:bg-[#34302B] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#1E3A5F] dark:text-[#93C5FD]" />
                    WOL 공식 원문 열기
                  </a>

                  <button
                    type="button"
                    onClick={() => setSelectedIndexItem(null)}
                    className="px-3 py-2 text-xs text-[#78716C] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F5F5F4] underline underline-offset-4 cursor-pointer"
                  >
                    수록 표제어로 돌아가기
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <ReadingCanvas
              entry={activeEntry}
              placeDB={placeDB}
              isRead={personal.readIds.includes(activeEntry.id)}
              highlights={personal.highlights[activeEntry.id] ?? []}
              activePlaceId={activePlaceId}
              activeScriptureRef={activeScriptureRef}
              onToggleRead={handleToggleRead}
              onEditStudy={() => setIsEditingStudy(true)}
              onClickScripture={handleClickScripture}
              onClickPlace={handleClickPlace}
              onAddHighlight={handleAddHighlight}
              onRemoveHighlight={handleRemoveHighlight}
            />
          )}
        </main>

        {/* RIGHT PANEL: Context Tools (Place Map, Scripture Lookup, Original Language, Personal Notes) */}
        <aside
          ref={rightPanelRef}
          className="border-t lg:border-t-0 lg:border-l border-[#E5DFD3] dark:border-[#2E2A25] bg-[#F7F4EE] dark:bg-[#181512] flex flex-col lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14"
        >
          {/* Right Panel Mode Selector */}
          <div className="px-4 py-2.5 border-b border-[#E5DFD3] dark:border-[#2E2A25] bg-white dark:bg-[#1C1917] flex items-center gap-1 overflow-x-auto">
            {(
              [
                ['all', '전체 도구'],
                ['place', '지명 지도'],
                ['scripture', '성구 대조'],
                ['language', '원어 · 메모']
              ] as [RightPanelFocus, string][]
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRightFocus(tab)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  rightFocus === tab
                    ? 'bg-[#1E3A5F] dark:bg-[#2563EB] text-white'
                    : 'text-[#57534E] dark:text-[#A8A29E] hover:bg-[#F3EFE7] dark:hover:bg-[#262320]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Promote whichever tool (Scripture vs Place) was clicked most recently when in 'all' view */}
            {rightFocus === 'all' && lastClickedTool === 'place' && (
              <>
                <div ref={mapSectionRef}>
                  <BiblicalMapCard
                    activePlace={activePlaceObj}
                    relatedPlaces={activeEntryPlaces}
                    allPlaces={allPlacesList}
                    onSelectPlace={(id) => {
                      setActivePlaceId(id);
                      setLastClickedTool('place');
                    }}
                  />
                </div>
                <div ref={scriptureSectionRef}>
                  <ScriptureLookupCard
                    activeScriptureRef={activeScriptureRef}
                    entryKeyScriptures={selectedIndexItem ? [] : activeEntry.keyScriptures}
                    scriptureDB={scriptureDB}
                    onSelectScripture={(ref) => {
                      setActiveScriptureRef(ref);
                      setLastClickedTool('scripture');
                    }}
                  />
                </div>
              </>
            )}

            {rightFocus === 'all' && lastClickedTool === 'scripture' && (
              <>
                <div ref={scriptureSectionRef}>
                  <ScriptureLookupCard
                    activeScriptureRef={activeScriptureRef}
                    entryKeyScriptures={selectedIndexItem ? [] : activeEntry.keyScriptures}
                    scriptureDB={scriptureDB}
                    onSelectScripture={(ref) => {
                      setActiveScriptureRef(ref);
                      setLastClickedTool('scripture');
                    }}
                  />
                </div>
                <div ref={mapSectionRef}>
                  <BiblicalMapCard
                    activePlace={activePlaceObj}
                    relatedPlaces={activeEntryPlaces}
                    allPlaces={allPlacesList}
                    onSelectPlace={(id) => {
                      setActivePlaceId(id);
                      setLastClickedTool('place');
                    }}
                  />
                </div>
              </>
            )}

            {rightFocus === 'place' && (
              <div ref={mapSectionRef} className="space-y-4">
                <BiblicalMapCard
                  activePlace={activePlaceObj}
                  relatedPlaces={activeEntryPlaces}
                  allPlaces={allPlacesList}
                  onSelectPlace={(id) => setActivePlaceId(id)}
                />

                {/* All places browser */}
                <div className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
                    <Compass className="w-3.5 h-3.5 text-[#92400E] dark:text-[#F59E0B]" />
                    전체 지명 지도 목록 ({allPlacesList.length}곳)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {allPlacesList.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActivePlaceId(p.id)}
                        className={`px-2 py-1 text-[11px] rounded transition-colors cursor-pointer ${
                          activePlaceObj?.id === p.id
                            ? 'bg-[#92400E] dark:bg-[#D97706] text-white font-medium'
                            : 'bg-[#F3EFE7] dark:bg-[#262320] text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#E5DFD3] dark:hover:bg-[#34302B]'
                        }`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {rightFocus === 'scripture' && (
              <div ref={scriptureSectionRef}>
                <ScriptureLookupCard
                  activeScriptureRef={activeScriptureRef}
                  entryKeyScriptures={selectedIndexItem ? [] : activeEntry.keyScriptures}
                  scriptureDB={scriptureDB}
                  onSelectScripture={(ref) => setActiveScriptureRef(ref)}
                />
              </div>
            )}

            {/* Original Language Card (shown in 'all' or 'language' tab if entry has originalWord) */}
            {(rightFocus === 'all' || rightFocus === 'language') && !selectedIndexItem && (
              <OriginalLanguageCard
                originalWord={activeEntry.originalWord}
                entryTitle={activeEntry.title}
              />
            )}

            {/* Personal Study Notes Card */}
            {(rightFocus === 'all' || rightFocus === 'language') && (
              <section
                aria-label="개인 연구 메모"
                className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-[#EFEAE0] dark:border-[#2E2A25] bg-[#F7F4EE] dark:bg-[#1F1C18] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <NotebookPen className="w-4 h-4 text-[#1E3A5F] dark:text-[#93C5FD]" />
                    <h3 className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                      개인 연구 메모
                    </h3>
                  </div>
                  <span className="text-[11px] text-[#78716C] dark:text-[#A8A29E] flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    자동 저장됨
                  </span>
                </div>
                <div className="p-3.5">
                  <textarea
                    value={activeNoteText}
                    onChange={(e) => handleUpdateNote(activeNoteKey, e.target.value)}
                    rows={5}
                    placeholder={`${
                      selectedIndexItem ? selectedIndexItem.term : activeEntry.title
                    }에 대한 묵상, 발표 요점, 추가 성구 메모를 자유롭게 기록하세요...`}
                    className="w-full p-2.5 text-[13px] leading-relaxed bg-[#FBF9F5] dark:bg-[#141210] border border-[#E5DFD3] dark:border-[#3F3A34] rounded-md text-[#1C1917] dark:text-[#E7E5E4] placeholder:text-[#78716C] dark:placeholder:text-[#78716C] focus:outline-none focus:border-[#1E3A5F] dark:focus:border-[#60A5FA] resize-y"
                  />
                </div>
              </section>
            )}
          </div>
        </aside>
      </div>

      {/* JSON Merge / Backup Modal */}
      <MergeBackupModal
        isOpen={isMergeModalOpen}
        data={{ entries, scriptureDB, placeDB, personal }}
        onClose={() => setIsMergeModalOpen(false)}
        onMergeBatch={handleMergeBatch}
        onResetDefaults={handleResetDefaults}
      />
    </div>
  );
}
