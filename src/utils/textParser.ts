import { PlaceInfo } from '../types/study';

export type TextSegment =
  | { type: 'text'; content: string }
  | { type: 'scripture'; content: string; ref: string }
  | { type: 'place'; content: string; placeId: string };

const SCRIPTURE_PATTERN =
  /(?:창세기|출애굽기|레위기|민수기|신명기|여호수아|사무엘상|사무엘하|열왕기상|열왕기하|욥기|시편|잠언|전도서|이사야|예레미야|에스겔|다니엘|호세아|요엘|아모스|요나|미가|스가랴|말라기|마태복음|마가복음|누가복음|요한복음|사도행전|로마서|고린도 전서|고린도 후서|갈라디아|에베소서|빌립보서|골로새서|데살로니가 전서|디모데 전서|디모데 후서|히브리서|야고보서|베드로 전서|베드로 후서|요한 1서|요한 계시록)\s+\d+:\d+(?:-\d+)?/g;

/**
 * Splits a Korean prose paragraph into plain text, clickable scripture references,
 * and clickable biblical place names from placeDB.
 */
export function parseInteractiveParagraph(
  text: string,
  placeDB: Record<string, PlaceInfo>
): TextSegment[] {
  // Build place match list sorted by descending length so "갈릴리 바다" matches before "갈릴리"
  const placeNameToId = new Map<string, string>();
  for (const place of Object.values(placeDB)) {
    placeNameToId.set(place.name, place.id);
    if (place.aliases) {
      for (const alias of place.aliases) {
        if (!placeNameToId.has(alias)) {
          placeNameToId.set(alias, place.id);
        }
      }
    }
  }

  const allPlaceNames = Array.from(placeNameToId.keys()).sort((a, b) => b.length - a.length);
  const escapedPlaces = allPlaceNames.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const placeRegexStr = escapedPlaces.length > 0 ? `(?:${escapedPlaces.join('|')})` : '(?!)';

  // Combined regex: match scripture references first, or place names
  const combinedRegex = new RegExp(
    `(${SCRIPTURE_PATTERN.source})|(${placeRegexStr})`,
    'g'
  );

  const segments: TextSegment[] = [];
  let lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = combinedRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: text.slice(lastIndex, match.index)
      });
    }

    if (match[1]) {
      segments.push({
        type: 'scripture',
        content: match[1],
        ref: match[1]
      });
    } else if (match[2]) {
      const matchedName = match[2];
      // Avoid splitting mid-word if the immediately preceding or following Hangul makes a different compound word
      // e.g., "예루살렘에", "갈릴리에서", "가나에서", "나사렛의", "시내 산에서" are valid Korean postpositions!
      // Guard against false-positive prefix inside a longer name like "아브라함" or "이스라엘"
      const prevChar = match.index > 0 ? text[match.index - 1] : '';
      const isHangul = /[\uAC00-\uD7A3]/.test(prevChar);
      if (isHangul) {
        segments.push({ type: 'text', content: matchedName });
      } else {
        const placeId = placeNameToId.get(matchedName) ?? matchedName;
        segments.push({
          type: 'place',
          content: matchedName,
          placeId
        });
      }
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({
      type: 'text',
      content: text.slice(lastIndex)
    });
  }

  return segments;
}

export function extractScriptureRefsFromText(text: string): string[] {
  const matches = text.match(SCRIPTURE_PATTERN);
  return matches ? Array.from(new Set(matches)) : [];
}
