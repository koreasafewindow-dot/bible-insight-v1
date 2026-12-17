import fs from 'node:fs';
import path from 'node:path';
import ts from '@typescript/typescript6';
// 성경 통찰 연구서 자동 데이터 검증 프로그램
// 검사 대상: entriesPart1.ts, entriesPart2.ts

const files = [
  'src/data/entriesPart1.ts',
  'src/data/entriesPart2.ts'
];

const BIBLE_BOOKS = new Set(`
창세기
출애굽기
레위기
민수기
신명기
여호수아
사사기
룻기
사무엘상
사무엘하
열왕기상
열왕기하
역대기상
역대기하
에스라
느헤미야
에스더
욥기
시편
잠언
전도서
솔로몬의 노래
이사야
예레미야
애가
에스겔
다니엘
호세아
요엘
아모스
오바댜
요나
미가
나훔
하박국
스바냐
학개
스가랴
말라기
마태복음
마가복음
누가복음
요한복음
사도행전
로마서
고린도 전서
고린도 후서
갈라디아
에베소서
빌립보서
골로새서
데살로니가 전서
데살로니가 후서
디모데 전서
디모데 후서
디도서
빌레몬서
히브리서
야고보서
베드로 전서
베드로 후서
요한 1서
요한 2서
요한 3서
유다서
요한 계시록
`.trim().split('\n'));

const issues = [];
const ids = new Map();
const titles = new Map();

let checkedEntries = 0;

function addIssue(file, line, level, code, message) {
  issues.push({
    file,
    line,
    level,
    code,
    message
  });
}

function getLine(sf, node) {
  return sf.getLineAndCharacterOfPosition(
    node.getStart(sf)
  ).line + 1;
}

function getProperty(object, key) {
  return object?.properties?.find(
    p =>
      ts.isPropertyAssignment(p) &&
      (p.name.text ?? p.name.getText()) === key
  )?.initializer;
}

function getString(node) {
  if (!node) return null;

  if (
    ts.isStringLiteral(node) ||
    ts.isNoSubstitutionTemplateLiteral(node)
  ) {
    return node.text;
  }

  return null;
}

function getArray(node) {
  if (node && ts.isArrayLiteralExpression(node)) {
    return [...node.elements];
  }

  return [];
}

// 성구 번호 형식 검사

function checkScriptureReference(ref, file, line) {
  const pattern =
    /^(.+?)\s+(\d+):(\d+)(?:-(\d+))?$/;

  const match = ref.match(pattern);

  if (!match) {
    addIssue(
      file,
      line,
      'error',
      'INVALID_REFERENCE',
      `성구 형식 오류: ${ref}`
    );

    return;
  }

  const book = match[1];
  const chapter = Number(match[2]);
  const verse = Number(match[3]);
  const endVerse = match[4]
    ? Number(match[4])
    : null;

  if (!BIBLE_BOOKS.has(book)) {
    addIssue(
      file,
      line,
      'error',
      'UNKNOWN_BOOK',
      `성경 책 이름 확인 필요: ${book}`
    );
  }

  if (
    chapter < 1 ||
    verse < 1 ||
    (endVerse !== null && endVerse < verse)
  ) {
    addIssue(
      file,
      line,
      'error',
      'INVALID_VERSE',
      `잘못된 성구 번호: ${ref}`
    );
  }
}

// 문장 검토

function checkText(text, file, line, field) {
  if (text.includes('하나님')) {
    addIssue(
      file,
      line,
      'warning',
      'TERMINOLOGY',
      `${field}: 하나님 → 하느님 표현 검토`
    );
  }

  if (
    text.includes('...') ||
    text.includes('…')
  ) {
    addIssue(
      file,
      line,
      'warning',
      'OMITTED_TEXT',
      `${field}: 생략된 내용 확인 필요`
    );
  }

  if (
    /["“”]/.test(text) &&
    /\d+:\d+/.test(text)
  ) {
    addIssue(
      file,
      line,
      'review',
      'BIBLE_QUOTATION',
      `${field}: 신세계역 원문 대조 필요`
    );
  }
}

// 표제어 검사

function inspectEntry(entry, sf, file) {
  checkedEntries++;

  const line = getLine(sf, entry);

  const id = getString(
    getProperty(entry, 'id')
  );

  const title = getString(
    getProperty(entry, 'title')
  );

  if (!id || !title) {
    addIssue(
      file,
      line,
      'error',
      'MISSING_FIELD',
      '표제어 ID 또는 제목 누락'
    );
  }

  // 중복 ID 검사

  if (id) {
    if (ids.has(id)) {
      addIssue(
        file,
        line,
        'error',
        'DUPLICATE_ID',
        `중복 ID: ${id}`
      );
    } else {
      ids.set(id, file);
    }
  }

  // 중복 표제어 검사

  if (title) {
    if (titles.has(title)) {
      addIssue(
        file,
        line,
        'error',
        'DUPLICATE_TITLE',
        `중복 표제어: ${title}`
      );
    } else {
      titles.set(title, file);
    }
  }

  // 관련 성구 검사

  const references = getArray(
    getProperty(entry, 'keyScriptures')
  );

  if (references.length === 0) {
    addIssue(
      file,
      line,
      'warning',
      'NO_SCRIPTURES',
      `${title ?? id}: 관련 성구 없음`
    );
  }

  for (const refNode of references) {
    const ref = getString(refNode);

    if (ref) {
      checkScriptureReference(
        ref,
        file,
        getLine(sf, refNode)
      );
    }
  }

  // 연구 본문 및 비유 검사

  function scan(node, field = '본문') {
    if (!node) return;

    if (ts.isPropertyAssignment(node)) {
      const key =
        node.name.text ?? node.name.getText(sf);

      field = key;

      if (key === 'referenceVerse') {
        const ref = getString(node.initializer);

        if (ref) {
          checkScriptureReference(
            ref,
            file,
            getLine(sf, node)
          );
        }
      }
    }

    const text = getString(node);

    if (
      text !== null &&
      [
        'paragraphs',
        'summary',
        'description',
        'applicationPoint'
      ].includes(field)
    ) {
      checkText(
        text,
        file,
        getLine(sf, node),
        field
      );
    }

    ts.forEachChild(
      node,
      child => scan(child, field)
    );
  }

  scan(entry);
}

// 파일 분석

for (const file of files) {
  if (!fs.existsSync(file)) {
    addIssue(
      file,
      0,
      'error',
      'FILE_NOT_FOUND',
      '데이터 파일을 찾을 수 없습니다.'
    );

    continue;
  }

  const code = fs.readFileSync(
    file,
    'utf8'
  );

  const sourceFile = ts.createSourceFile(
    file,
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );

  for (const diagnostic of sourceFile.parseDiagnostics) {
    addIssue(
      file,
      sourceFile.getLineAndCharacterOfPosition(
        diagnostic.start ?? 0
      ).line + 1,
      'error',
      'SYNTAX_ERROR',
      ts.flattenDiagnosticMessageText(
        diagnostic.messageText,
        ' '
      )
    );
  }

  function walk(node) {
    if (
      ts.isVariableDeclaration(node) &&
      /^ENTRIES_PART_[12]$/.test(
        node.name.getText(sourceFile)
      )
    ) {
      const array = node.initializer;

      if (
        array &&
        ts.isArrayLiteralExpression(array)
      ) {
        for (const entry of array.elements) {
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

// 검사 결과

const totals = {
  error: issues.filter(
    x => x.level === 'error'
  ).length,

  warning: issues.filter(
    x => x.level === 'warning'
  ).length,

  review: issues.filter(
    x => x.level === 'review'
  ).length
};

const report = {
  checkedEntries,
  totals,
  issues,
  note:
    '성경 원문 정확성 및 역사적 사실은 별도 대조가 필요합니다.'
};

// 보고서 저장

fs.mkdirSync(
  'audit-reports',
  { recursive: true }
);

fs.writeFileSync(
  path.join(
    'audit-reports',
    'report.json'
  ),
  JSON.stringify(report, null, 2),
  'utf8'
);

console.log('===== 성경 통찰 데이터 검증 =====');

console.log(
  `검사한 표제어: ${checkedEntries}개`
);

console.log(
  `오류: ${totals.error}개`
);

console.log(
  `경고: ${totals.warning}개`
);

console.log(
  `추가 검토: ${totals.review}개`
);

for (const issue of issues) {
  console.log(
    `[${issue.level}] ${issue.file}:${issue.line} ${issue.message}`
  );
}

console.log(
  '보고서: audit-reports/report.json'
);

process.exitCode =
  totals.error > 0 ? 1 : 0;
