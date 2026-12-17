import fs from 'node:fs';
import path from 'node:path';
import ts from '@typescript/typescript6';

// 성경 통찰 연구서 2차 성구 인용 검증 프로그램
// 원본 수정 없이 검사 보고서만 생성합니다.

const DATA_FILES = [
  'src/data/entriesPart1.ts',
  'src/data/entriesPart2.ts'
];

const REFERENCE_FILE =
  'reference-verses.json';

const REPORT_FILE =
  'audit-reports/scripture-quote-report.json';

const scripturePattern =
  /([가-힣][가-힣\s]*?)\s+(\d+):(\d+)(?:-(\d+))?/g;

const quotePattern =
  /["“‘]([^"”’]{3,300})["”’]/g;

function normalize(text) {
  return String(text)
    .normalize('NFC')
    .replace(/[“”‘’"'.,!?;:()[\]{}]/g, '')
    .replace(/\s+/g, '')
    .trim();
}

function readReferenceData() {
  if (!fs.existsSync(REFERENCE_FILE)) {
    console.log(
      '기준 성구 데이터가 없습니다. 인용문 추출만 수행합니다.'
    );

    return {};
  }

  const data = JSON.parse(
    fs.readFileSync(REFERENCE_FILE, 'utf8')
  );

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('기준 데이터는 성구별 JSON 객체여야 합니다.');
  }

  return data;
}

const referenceData = readReferenceData();

const results = [];

function getProperty(object, name) {
  if (!object || !ts.isObjectLiteralExpression(object)) {
    return undefined;
  }

  const property = object.properties.find(
    p =>
      ts.isPropertyAssignment(p) &&
      (p.name.text ?? '') === name
  );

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

function extractReferences(text) {
  const found = [];

  for (const match of text.matchAll(scripturePattern)) {
    const ref = (
      match[1].trim() +
      ' ' +
      match[2] +
      ':' +
      match[3] +
      (match[4] ? '-' + match[4] : '')
    );

    if (!found.includes(ref)) {
      found.push(ref);
    }
  }

  return found;
}

function compareQuote(quote, references) {
  if (references.length === 0) {
    return {
      status: 'NO_REFERENCE',
      message: '연결할 성구를 찾지 못했습니다.'
    };
  }

  const available = references
    .filter(ref =>
      typeof referenceData[ref] === 'string' &&
      referenceData[ref].trim()
    );

  if (available.length === 0) {
    return {
      status: 'NOT_VERIFIED',
      message: '기준 성경 데이터가 없거나 해당 성구가 미등록입니다.'
    };
  }

  const target = normalize(quote);

  if (!target) {
    return {
      status: 'NOT_VERIFIED',
      message: '비교할 내용이 없습니다.'
    };
  }

  for (const ref of available) {
    const official = normalize(referenceData[ref]);

    if (target === official) {
      return {
        status: 'EXACT',
        matchedRef: ref,
        message: '기준 성구 전체와 일치합니다.'
      };
    }

    if (official.includes(target)) {
      return {
        status: 'PARTIAL',
        matchedRef: ref,
        message: '기준 성구의 일부와 일치합니다.'
      };
    }
  }

  return {
    status: 'DIFFERENT',
    message: '기준 성구에서 일치하는 표현을 찾지 못했습니다.'
  };
}

function inspectText(
  text,
  file,
  line,
  entryId,
  entryTitle
) {
  const references = extractReferences(text);

  for (const match of text.matchAll(quotePattern)) {
    const quote = match[1].trim();

    const comparison = compareQuote(
      quote,
      references
    );

    results.push({
      file,
      line,
      entryId,
      entryTitle,
      quote,
      references,
      ...comparison
    });
  }
}

function inspectEntry(entry, sourceFile, file) {
  const entryId = getString(
    getProperty(entry, 'id')
  );

  const entryTitle = getString(
    getProperty(entry, 'title')
  );

  function scan(node, field = '') {
    if (!node) return;

    if (ts.isPropertyAssignment(node)) {
      field = node.name.text ?? field;
    }

    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node)
    ) {
      const text = node.text;

      if (
        [
          'paragraphs',
          'description',
          'summary',
          'applicationPoint'
        ].includes(field)
      ) {
        inspectText(
          text,
          file,
          getLine(sourceFile, node),
          entryId,
          entryTitle
        );
      }
    }

    ts.forEachChild(node, child => {
      scan(child, field);
    });
  }

  scan(entry);
}

let checkedEntries = 0;

for (const file of DATA_FILES) {
  if (!fs.existsSync(file)) {
    throw new Error(`검사 파일이 없습니다: ${file}`);
  }

  const code = fs.readFileSync(file, 'utf8');

  const sourceFile = ts.createSourceFile(
    file,
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );

  if (sourceFile.parseDiagnostics.length > 0) {
    throw new Error(`TypeScript 구문 오류: ${file}`);
  }

  function walk(node) {
    if (
      ts.isVariableDeclaration(node) &&
      /^ENTRIES_PART_[12]$/.test(
        node.name.getText(sourceFile)
      )
    ) {
      const list = node.initializer;

      if (
        list &&
        ts.isArrayLiteralExpression(list)
      ) {
        for (const entry of list.elements) {
          if (ts.isObjectLiteralExpression(entry)) {
            checkedEntries++;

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

const totals = {
  exact: 0,
  partial: 0,
  different: 0,
  notVerified: 0,
  noReference: 0
};

for (const result of results) {
  switch (result.status) {
    case 'EXACT':
      totals.exact++;
      break;

    case 'PARTIAL':
      totals.partial++;
      break;

    case 'DIFFERENT':
      totals.different++;
      break;

    case 'NO_REFERENCE':
      totals.noReference++;
      break;

    default:
      totals.notVerified++;
  }
}

const report = {
  version: 2,
  checkedEntries,
  checkedQuotes: results.length,
  referenceDataAvailable:
    Object.keys(referenceData).length > 0,
  totals,
  results,
  note:
    '자동 비교 결과는 최종적인 번역 정확성 검증을 의미하지 않습니다. 출처, 문맥, 성구 범위를 별도로 확인해야 합니다.'
};

fs.mkdirSync(
  path.dirname(REPORT_FILE),
  { recursive: true }
);

fs.writeFileSync(
  REPORT_FILE,
  JSON.stringify(report, null, 2),
  'utf8'
);

console.log('===== 성경 통찰 2차 검증 =====');
console.log(`표제어: ${checkedEntries}개`);
console.log(`추출한 인용문: ${results.length}개`);
console.log(`전체 일치: ${totals.exact}개`);
console.log(`부분 일치: ${totals.partial}개`);
console.log(`표현 차이: ${totals.different}개`);
console.log(`미검증: ${totals.notVerified}개`);
console.log(`성구 연결 불명: ${totals.noReference}개`);
console.log(`보고서: ${REPORT_FILE}`);
