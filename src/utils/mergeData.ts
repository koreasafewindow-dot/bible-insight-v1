import {
  BackupPayload,
  HighlightRecord,
  InsightEntry,
  MergeSummary,
  PersonalStudyState,
  PlaceInfo,
  ScriptureVerse
} from '../types/study';

export interface AppStudyData {
  entries: InsightEntry[];
  scriptureDB: Record<string, ScriptureVerse>;
  placeDB: Record<string, PlaceInfo>;
  personal: PersonalStudyState;
}

/**
 * Safely merges an imported JSON payload with existing entries, scriptureDB,
 * placeDB, originalWord info, illustrations, reflectionQuestions, and personal study records.
 * Never destroys existing user notes, highlights, read records, or user-edited study content.
 */
export function mergeBackupPayload(
  current: AppStudyData,
  incoming: Partial<BackupPayload>
): { next: AppStudyData; summary: MergeSummary } {
  const summary: MergeSummary = {
    addedEntries: 0,
    updatedEntries: 0,
    addedScriptures: 0,
    addedPlaces: 0,
    mergedNotes: 0,
    mergedHighlights: 0,
    mergedReadIds: 0
  };

  // 1. Merge Entries (cumulative merge without losing user-authored edits)
  const entryMap = new Map<string, InsightEntry>();
  for (const e of current.entries) {
    entryMap.set(e.id, e);
  }

  if (Array.isArray(incoming.entries)) {
    for (const rawEntry of incoming.entries) {
      if (!rawEntry || !rawEntry.id || !rawEntry.title) continue;
      const existing = entryMap.get(rawEntry.id);
      if (!existing) {
        entryMap.set(rawEntry.id, rawEntry);
        summary.addedEntries++;
      } else {
        const mergedIllustrations = mergeIllustrations(
          existing.illustrations,
          rawEntry.illustrations
        );
        const mergedSections = mergeSections(existing.sections, rawEntry.sections);
        const mergedQuestions = Array.from(
          new Set([
            ...(existing.reflectionQuestions ?? []),
            ...(rawEntry.reflectionQuestions ?? [])
          ])
        );
        const mergedGeoNote = combineOptionalNotes(
          existing.personalGeoLangNote,
          rawEntry.personalGeoLangNote
        );

        const mergedEntry: InsightEntry = {
          ...existing,
          ...rawEntry,
          summary: existing.isUserEdited
            ? existing.summary
            : rawEntry.summary || existing.summary,
          sections: mergedSections,
          keyScriptures: Array.from(
            new Set([...(existing.keyScriptures ?? []), ...(rawEntry.keyScriptures ?? [])])
          ),
          relatedPlaces: Array.from(
            new Set([...(existing.relatedPlaces ?? []), ...(rawEntry.relatedPlaces ?? [])])
          ),
          originalWord: existing.originalWord ?? rawEntry.originalWord,
          illustrations: mergedIllustrations,
          personalGeoLangNote: mergedGeoNote,
          reflectionQuestions:
            mergedQuestions.length > 0 ? mergedQuestions : undefined,
          linkedIndexId: rawEntry.linkedIndexId ?? existing.linkedIndexId,
          isUserEdited: existing.isUserEdited || rawEntry.isUserEdited
        };
        entryMap.set(rawEntry.id, mergedEntry);
        summary.updatedEntries++;
      }
    }
  }

  // 2. Merge scriptureDB
  const nextScriptureDB: Record<string, ScriptureVerse> = { ...current.scriptureDB };
  if (incoming.scriptureDB && typeof incoming.scriptureDB === 'object') {
    for (const [key, verse] of Object.entries(incoming.scriptureDB)) {
      if (!verse || !verse.text) continue;
      const normKey = (verse.ref || key).trim();
      if (!nextScriptureDB[normKey]) {
        summary.addedScriptures++;
      }
      nextScriptureDB[normKey] = {
        ref: normKey,
        book: verse.book || normKey.split(' ')[0] || '',
        chapterVerse: verse.chapterVerse || normKey.split(' ').slice(1).join(' ') || '',
        text: verse.text,
        translationNote: verse.translationNote ?? nextScriptureDB[normKey]?.translationNote
      };
    }
  }

  // 3. Merge placeDB
  const nextPlaceDB: Record<string, PlaceInfo> = { ...current.placeDB };
  if (incoming.placeDB && typeof incoming.placeDB === 'object') {
    for (const [key, place] of Object.entries(incoming.placeDB)) {
      if (!place || !place.name || !place.coords) continue;
      const placeId = place.id || key;
      if (!nextPlaceDB[placeId]) {
        summary.addedPlaces++;
      }
      nextPlaceDB[placeId] = {
        ...nextPlaceDB[placeId],
        ...place,
        id: placeId,
        aliases: Array.from(
          new Set([...(nextPlaceDB[placeId]?.aliases ?? []), ...(place.aliases ?? [])])
        )
      };
    }
  }

  // 4. Merge Personal Study State (Notes, Highlights, ReadIds) — strictly non-destructive
  const nextNotes = { ...current.personal.notes };
  if (incoming.personal?.notes) {
    for (const [entryId, noteText] of Object.entries(incoming.personal.notes)) {
      if (!noteText || typeof noteText !== 'string') continue;
      const existingNote = nextNotes[entryId];
      if (!existingNote) {
        nextNotes[entryId] = noteText;
        summary.mergedNotes++;
      } else if (existingNote !== noteText && !existingNote.includes(noteText)) {
        nextNotes[entryId] = `${existingNote}\n\n[병합된 메모]\n${noteText}`;
        summary.mergedNotes++;
      }
    }
  }

  const nextHighlights: Record<string, HighlightRecord[]> = { ...current.personal.highlights };
  if (incoming.personal?.highlights) {
    for (const [entryId, incomingList] of Object.entries(incoming.personal.highlights)) {
      if (!Array.isArray(incomingList)) continue;
      const currentList = nextHighlights[entryId] ?? [];
      const seen = new Set(currentList.map((h) => `${h.text}::${h.color}`));
      const combined = [...currentList];
      for (const item of incomingList) {
        if (!item?.text) continue;
        const sig = `${item.text}::${item.color}`;
        if (!seen.has(sig)) {
          seen.add(sig);
          combined.push(item);
          summary.mergedHighlights++;
        }
      }
      nextHighlights[entryId] = combined;
    }
  }

  const readSet = new Set(current.personal.readIds);
  if (Array.isArray(incoming.personal?.readIds)) {
    for (const id of incoming.personal.readIds) {
      if (typeof id === 'string' && !readSet.has(id)) {
        readSet.add(id);
        summary.mergedReadIds++;
      }
    }
  }

  return {
    next: {
      entries: Array.from(entryMap.values()),
      scriptureDB: nextScriptureDB,
      placeDB: nextPlaceDB,
      personal: {
        notes: nextNotes,
        highlights: nextHighlights,
        readIds: Array.from(readSet)
      }
    },
    summary
  };
}

function mergeIllustrations(
  existing: InsightEntry['illustrations'],
  incoming: InsightEntry['illustrations']
): InsightEntry['illustrations'] {
  if (!incoming || incoming.length === 0) return existing;
  if (!existing || existing.length === 0) return incoming;
  const seen = new Set(existing.map((i) => i.title));
  const merged = [...existing];
  for (const item of incoming) {
    if (!seen.has(item.title)) {
      seen.add(item.title);
      merged.push(item);
    }
  }
  return merged;
}

function mergeSections(
  existing: InsightEntry['sections'],
  incoming: InsightEntry['sections'] | undefined
): InsightEntry['sections'] {
  if (!incoming || incoming.length === 0) return existing;
  if (!existing || existing.length === 0) return incoming;
  const byHeading = new Map(existing.map((s) => [s.heading, { ...s, paragraphs: [...s.paragraphs] }]));
  for (const inc of incoming) {
    const found = byHeading.get(inc.heading);
    if (!found) {
      byHeading.set(inc.heading, { heading: inc.heading, paragraphs: [...inc.paragraphs] });
    } else {
      for (const p of inc.paragraphs) {
        if (!found.paragraphs.includes(p)) {
          found.paragraphs.push(p);
        }
      }
    }
  }
  return Array.from(byHeading.values());
}

function combineOptionalNotes(existing?: string, incoming?: string): string | undefined {
  if (!existing) return incoming;
  if (!incoming || existing.includes(incoming)) return existing;
  return `${existing}\n\n${incoming}`;
}
