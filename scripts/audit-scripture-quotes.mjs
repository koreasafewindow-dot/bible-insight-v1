import fs from 'node:fs';
import path from 'node:path';
import ts from '@typescript/typescript6';

/*
 * 성경 통찰 연구서
 * 2차 성경 인용 자동 검증 프로그램 v3
 *
 * 주요 기능
 * 1. 표제어의 성경 인용 후보 추출
 * 2. 성경 책 이름과 장절 번호 인식
 * 3. 일반 설명과 인용 후보 구분
 * 4. 기준 성구 데이터와 비교
 * 5. 검증 결과 보고서 생성
 *
 * 주의
 * 성경 본문을 자동으로 수정하지 않습니다.
 * 개인 메모와 기존 연구 데이터도 변경하지 않습니다.
 */

const DATA_FILES = [
  'src/data/entriesPart1.ts',
  'src/data/entriesPart2.ts'
];

const REFERENCE_FILE =
  process.env.SCRIPTURE_REFERENCE_FILE ||
  'reference-verses.json';

const REPORT_FILE =
  'audit-reports/scripture-quote-report.json';

// 성경 66권 이름
const BIBLE_BOOKS = [
  '창세기',
  '출애굽기',
  '레위기',
  '민수기',
  '신명기',
  '여호수아',
  '사사기',
  '룻기',
  '사무엘상',
  '사무엘하',
  '열왕기상',
  '열왕기하',
  '역대기상',
  '역대기하',
  '에스라',
  '느헤미야',
  '에스더',
  '욥기',
  '시편',
  '잠언',
  '전도서',
  '솔로몬의 노래',
  '이사야',
  '예레미야',
  '애가',
  '에스겔',
  '다니엘',
  '호세아',
  '요엘',
  '아모스',
  '오바댜',
  '요나',
  '미가',
  '나훔',
  '하박국',
  '스바냐',
  '학개',
  '스가랴',
  '말라기',
  '마태복음',
  '마가복음',
  '누가복음',
  '요한복음',
  '사도행전',
  '로마서',
  '고린도 전서',
  '고린도 후서',
  '갈라디아',
  '에베소서',
  '빌립보서',
  '골로새서',
  '데살로니가 전서',
  '데살로니가 후서',
  '디모데 전서',
  '디모데 후서',
  '디도서',
  '빌레몬서',
  '히브리서',
  '야고보서',
  '베드로 전서',
  '베드로 후서',
  '요한 1서',
  '요한 2서',
  '요한 3서',
  '유다서',
  '요한 계시록'
];

function escapeRegex(value) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&'
  );
}

const bookPattern = BIBLE_BOOKS
  .sort((a, b) => b.length - a.length)
  .map(escapeRegex)
  .join('|');

// 성경 책 이름 + 장절 번호
const SCRIPTURE_REGEX = new RegExp(
  `(${bookPattern})\\s+(\\d+):(\\d+)(?:-(\\d+))?`,
  'g'
);

// 따옴표 안의 문장
const QUOTE_REGEX =
  /["“‘]([^"”’]{2,500})["”’]/g;
// 분석할 텍스트 필드
const TEXT_FIELDS = new Set([
  'summary',
  'paragraphs',
  'description',
  'applicationPoint'
]);

const results = [];
const errors = [];

let checkedEntries = 0;

function normalizeText(text) {
  return String(text ?? '')
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .trim();
}

function readReferenceData() {
  if (!fs.existsSync(REFERENCE_FILE)) {
    console.log(
      '기준 성구 데이터 없음: 인용 후보 추출만 수행합니다.'
    );

    return {};
  }

  const data = JSON.parse(
    fs.readFileSync(REFERENCE_FILE, 'utf8')
  );

  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data)
  ) {
    throw new Error(
      '기준 성구 데이터는 JSON 객체여야 합니다.'
    );
  }

  return data;
}

const referenceData = readReferenceData();

function getProperty(object, key) {
  if (!ts.isObjectLiteralExpression(object)) {
    return undefined;
  }

  const property = object.properties.find(p => {
    if (!ts.isPropertyAssignment(p)) {
      return false;
    }

    return (
      p.name.text ??
      p.name.getText()
    ) === key;
  });

  return property?.initializer;
}

function getString(node) {
  if (
    node &&
    (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node)
    )
  ) {
    return node.text;
  }

  return '';
}

function getLine(sourceFile, node) {
  return sourceFile
    .getLineAndCharacterOfPosition(
      node.getStart(sourceFile)
    ).line + 1;
}

// 성경 책 이름을 기준으로 성구 추출
function extractReferences(text) {
  const references = [];

  const regex = new RegExp(
    SCRIPTURE_REGEX.source,
    'g'
  );

  for (const match of text.matchAll(regex)) {
    const book = match[1];
    const chapter = Number(match[2]);
    const verse = Number(match[3]);
    const endVerse = match[4]
      ? Number(match[4])
      : null;

    if (
      chapter < 1 ||
      verse < 1 ||
      (
        endVerse !== null &&
        endVerse < verse
      )
    ) {
      continue;
    }

    const ref =
      `${book} ${chapter}:${verse}` +
      (
        endVerse !== null
          ? `-${endVerse}`
          : ''
      );

    references.push({
      ref,
      start: match.index,
      end: match.index + match[0].length
    });
  }

  return references;
}

// 인용문과 가까운 성구 찾기
function findNearestReference(
  quoteStart,
  references
) {
  if (!references.length) {
    return null;
  }

  const sorted = [...references].sort(
    (a, b) => {
      const distanceA = Math.min(
        Math.abs(a.start - quoteStart),
        Math.abs(a.end - quoteStart)
      );

      const distanceB = Math.min(
        Math.abs(b.start - quoteStart),
        Math.abs(b.end - quoteStart)
      );

      return distanceA - distanceB;
    }
  );

  return sorted[0]?.ref ?? null;
}

// 인용 후보와 일반 표현 구분
function classifyQuotation(
  quote,
  field,
  reference
) {
  if (!reference) {
    return 'CONTEXT_REVIEW';
  }

  if (field === 'summary') {
    return 'CONTEXT_REVIEW';
  }

  if (quote.length < 5) {
    return 'CONTEXT_REVIEW';
  }

  if (/[?？]$/.test(quote)) {
    return 'CONTEXT_REVIEW';
  }

  return 'SCRIPTURE_CANDIDATE';
}

// 기준 성경과 비교
function compareWithReference(
  quote,
  reference
) {
  if (!reference) {
    return {
      status: 'NO_REFERENCE',
      message: '연결된 성구를 확정하지 못했습니다.'
    };
  }

  const official = referenceData[reference];

  if (
    typeof official !== 'string' ||
    !official.trim()
  ) {
    return {
      status: 'NOT_VERIFIED',
      message: '기준 성구가 없어서 비교하지 못했습니다.'
    };
  }

  const expected = normalizeText(official);
  const actual = normalizeText(quote);

  if (!actual || !expected) {
    return {
      status: 'NOT_VERIFIED',
      message: '비교 가능한 텍스트가 없습니다.'
    };
  }

  if (actual === expected) {
    return {
      status: 'EXACT',
      message: '정규화한 기준 성구 전체와 일치합니다.'
    };
  }

  if (expected.includes(actual)) {
    return {
      status: 'PARTIAL',
      message: '기준 성구에 동일한 표현이 포함됩니다.'
    };
  }

  return {
    status: 'POSSIBLE_DIFFERENCE',
    message: '표현 차이 가능성이 있어 검토가 필요합니다.'
  };
}

// 텍스트 분석
function inspectText(
  text,
  file,
  line,
  entryId,
  entryTitle,
  field
) {
  const references = extractReferences(text);

  const regex = new RegExp(
    QUOTE_REGEX.source,
    'g'
  );

  for (const match of text.matchAll(regex)) {
    const quote = match[1].trim();

    const reference = findNearestReference(
      match.index,
      references
    );

    const classification = classifyQuotation(
      quote,
      field,
      reference
    );

    let comparison;

    if (classification === 'CONTEXT_REVIEW') {
      comparison = {
        status: 'CONTEXT_REVIEW',
        message:
          '성경 직접 인용인지 일반 설명인지 확인이 필요합니다.'
      };
    } else {
      comparison = compareWithReference(
        quote,
        reference
      );
    }

    results.push({
      file,
      line,
      entryId,
      entryTitle,
      field,
      quote,
      reference,
      references: references.map(r => r.ref),
      classification,
      ...comparison
    });
  }
}

// 표제어 분석
function inspectEntry(
  entry,
  sourceFile,
  file
) {
  checkedEntries++;

  const entryId = getString(
    getProperty(entry, 'id')
  );

  const entryTitle = getString(
    getProperty(entry, 'title')
  );

  function scan(node, field = '') {
    if (!node) return;

    if (ts.isPropertyAssignment(node)) {
      const nextField =
        node.name.text ?? field;

      scan(node.initializer, nextField);
      return;
    }

    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node)
    ) {
      if (TEXT_FIELDS.has(field)) {
        inspectText(
          node.text,
          file,
          getLine(sourceFile, node),
          entryId,
          entryTitle,
          field
        );
      }

      return;
    }

    ts.forEachChild(
      node,
      child => scan(child, field)
    );
  }

  scan(entry);
}

// 파일 검사
for (const file of DATA_FILES) {
  if (!fs.existsSync(file)) {
    errors.push({
      file,
      message: '파일이 존재하지 않습니다.'
    });

    continue;
  }

  const source = fs.readFileSync(
    file,
    'utf8'
  );

  const sourceFile = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );

  if (sourceFile.parseDiagnostics.length > 0) {
    errors.push({
      file,
      message: 'TypeScript 구문 오류가 있습니다.'
    });

    continue;
  }

  function walk(node) {
    if (
      ts.isVariableDeclaration(node) &&
      /^ENTRIES_PART_[12]$/.test(
        node.name.getText(sourceFile)
      )
    ) {
      const initializer = node.initializer;

      if (
        initializer &&
        ts.isArrayLiteralExpression(initializer)
      ) {
        for (const entry of initializer.elements) {
          if (ts.isObjectLiteralExpression(entry)) {
            inspectEntry(
              entry,
              sourceFile,
              file
            );
          }
        }
      }
    }

    ts.forEachChild(node, walk);
  }

  walk(sourceFile);
}

// 결과 집계
const totals = {
  exact: 0,
  partial: 0,
  possibleDifference: 0,
  notVerified: 0,
  noReference: 0,
  contextReview: 0
};

for (const item of results) {
  switch (item.status) {
    case 'EXACT':
      totals.exact++;
      break;

    case 'PARTIAL':
      totals.partial++;
      break;

    case 'POSSIBLE_DIFFERENCE':
      totals.possibleDifference++;
      break;

    case 'NOT_VERIFIED':
      totals.notVerified++;
      break;

    case 'NO_REFERENCE':
      totals.noReference++;
      break;

    case 'CONTEXT_REVIEW':
      totals.contextReview++;
      break;
  }
}

const report = {
  version: 3,
  checkedEntries,
  checkedQuotes: results.length,
  referenceDataAvailable:
    Object.keys(referenceData).length > 0,
  totals,
  errors,
  results,
  note:
    '정규화 비교 결과는 최종적인 번역 정확성 검증이 아닙니다. 문맥과 공식 출처 검토가 필요합니다.'
};

// 보고서 저장
fs.mkdirSync(
  path.dirname(REPORT_FILE),
  { recursive: true }
);

fs.writeFileSync(
  REPORT_FILE,
  JSON.stringify(report, null, 2),
  'utf8'
);

// 실행 결과
console.log(
  '===== 성경 통찰 2차 자동 검증 v3 ====='
);

console.log(
  `검사 표제어: ${checkedEntries}개`
);

console.log(
  `인용 후보: ${results.length}개`
);

console.log(
  `전체 일치: ${totals.exact}개`
);

console.log(
  `부분 일치: ${totals.partial}개`
);

console.log(
  `표현 차이 가능성: ${totals.possibleDifference}개`
);

console.log(
  `미검증: ${totals.notVerified}개`
);

console.log(
  `성구 연결 불명: ${totals.noReference}개`
);

console.log(
  `문맥 검토 대상: ${totals.contextReview}개`
);

console.log(
  `보고서: ${REPORT_FILE}`
);

if (errors.length > 0) {
  console.error(
    '검사 파일 오류가 발견되었습니다.',
    errors
  );

  process.exitCode = 1;
}
