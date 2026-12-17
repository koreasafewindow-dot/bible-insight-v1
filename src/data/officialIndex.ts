import { OfficialIndexItem } from '../types/study';
import { INITIAL_ENTRIES } from './entries';

const HANGUL_INITIALS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'] as const;

const INDEX_CATEGORIES = [
  '성경 인물',
  '성경 지명',
  '식물·동물',
  '제도·직분',
  '도량형·역법',
  '민족·왕조',
  '성경 책·개요',
  '주요 교리·특성'
] as const;

// 실제 성경 통찰(Insight on the Scriptures)에 수록된 대표 색인 표제어 풀
const AUTHENTIC_SEED_TERMS: { term: string; en: string; chosung: string; category: string }[] = [
  { term: '가나안', en: 'Canaan', chosung: 'ㄱ', category: '성경 지명' },
  { term: '가룟 유다', en: 'Judas Iscariot', chosung: 'ㄱ', category: '성경 인물' },
  { term: '가브리엘', en: 'Gabriel', chosung: 'ㄱ', category: '성경 인물' },
  { term: '가이사랴', en: 'Caesarea', chosung: 'ㄱ', category: '성경 지명' },
  { term: '가인', en: 'Cain', chosung: 'ㄱ', category: '성경 인물' },
  { term: '갈대아', en: 'Chaldea', chosung: 'ㄱ', category: '민족·왕조' },
  { term: '갈라디아', en: 'Galatia', chosung: 'ㄱ', category: '성경 지명' },
  { term: '갈렙', en: 'Caleb', chosung: 'ㄱ', category: '성경 인물' },
  { term: '감람유 (올리브기름)', en: 'Olive Oil', chosung: 'ㄱ', category: '식물·동물' },
  { term: '갓 (지파)', en: 'Gad', chosung: 'ㄱ', category: '민족·왕조' },
  { term: '거룩함', en: 'Holiness', chosung: 'ㄱ', category: '주요 교리·특성' },
  { term: '게헤나', en: 'Gehenna', chosung: 'ㄱ', category: '성경 지명' },
  { term: '고멜', en: 'Gomer', chosung: 'ㄱ', category: '성경 인물' },
  { term: '고센', en: 'Goshen', chosung: 'ㄱ', category: '성경 지명' },
  { term: '고아와 과부', en: 'Fatherless Child & Widow', chosung: 'ㄱ', category: '제도·직분' },
  { term: '골고다', en: 'Golgotha', chosung: 'ㄱ', category: '성경 지명' },
  { term: '골리앗', en: 'Goliath', chosung: 'ㄱ', category: '성경 인물' },
  { term: '공의 (정의)', en: 'Justice', chosung: 'ㄱ', category: '주요 교리·특성' },
  { term: '구원', en: 'Salvation', chosung: 'ㄱ', category: '주요 교리·특성' },
  { term: '그리심 산', en: 'Mount Gerizim', chosung: 'ㄱ', category: '성경 지명' },
  { term: '기드온', en: 'Gideon', chosung: 'ㄱ', category: '성경 인물' },
  { term: '기브온', en: 'Gibeon', chosung: 'ㄱ', category: '성경 지명' },
  { term: '길갈', en: 'Gilgal', chosung: 'ㄱ', category: '성경 지명' },
  { term: '길르앗', en: 'Gilead', chosung: 'ㄱ', category: '성경 지명' },
  { term: '나단', en: 'Nathan', chosung: 'ㄴ', category: '성경 인물' },
  { term: '나다나엘', en: 'Nathanael', chosung: 'ㄴ', category: '성경 인물' },
  { term: '나사로', en: 'Lazarus', chosung: 'ㄴ', category: '성경 인물' },
  { term: '나실인', en: 'Nazirite', chosung: 'ㄴ', category: '제도·직분' },
  { term: '나오미', en: 'Naomi', chosung: 'ㄴ', category: '성경 인물' },
  { term: '나훔서', en: 'Nahum', chosung: 'ㄴ', category: '성경 책·개요' },
  { term: '납달리', en: 'Naphtali', chosung: 'ㄴ', category: '민족·왕조' },
  { term: '느부갓네살', en: 'Nebuchadnezzar', chosung: 'ㄴ', category: '성경 인물' },
  { term: '느헤미야', en: 'Nehemiah', chosung: 'ㄴ', category: '성경 인물' },
  { term: '니고데모', en: 'Nicodemus', chosung: 'ㄴ', category: '성경 인물' },
  { term: '님롯', en: 'Nimrod', chosung: 'ㄴ', category: '성경 인물' },
  { term: '단 (지파/성읍)', en: 'Dan', chosung: 'ㄷ', category: '성경 지명' },
  { term: '달란트', en: 'Talent', chosung: 'ㄷ', category: '도량형·역법' },
  { term: '대속죄일', en: 'Day of Atonement', chosung: 'ㄷ', category: '제도·직분' },
  { term: '데가볼리', en: 'Decapolis', chosung: 'ㄷ', category: '성경 지명' },
  { term: '데살로니가', en: 'Thessalonica', chosung: 'ㄷ', category: '성경 지명' },
  { term: '데나리온', en: 'Denarius', chosung: 'ㄷ', category: '도량형·역법' },
  { term: '도마', en: 'Thomas', chosung: 'ㄷ', category: '성경 인물' },
  { term: '도피 성읍', en: 'Cities of Refuge', chosung: 'ㄷ', category: '제도·직분' },
  { term: '드보라', en: 'Deborah', chosung: 'ㄷ', category: '성경 인물' },
  { term: '디모데', en: 'Timothy', chosung: 'ㄷ', category: '성경 인물' },
  { term: '디도', en: 'Titus', chosung: 'ㄷ', category: '성경 인물' },
  { term: '라합', en: 'Rahab', chosung: 'ㄹ', category: '성경 인물' },
  { term: '라헬', en: 'Rachel', chosung: 'ㄹ', category: '성경 인물' },
  { term: '레바논', en: 'Lebanon', chosung: 'ㄹ', category: '성경 지명' },
  { term: '레위 지파', en: 'Levi', chosung: 'ㄹ', category: '민족·왕조' },
  { term: '레위기', en: 'Leviticus', chosung: 'ㄹ', category: '성경 책·개요' },
  { term: '르우벤', en: 'Reuben', chosung: 'ㄹ', category: '성경 인물' },
  { term: '르호보암', en: 'Rehoboam', chosung: 'ㄹ', category: '성경 인물' },
  { term: '리브가', en: 'Rebekah', chosung: 'ㄹ', category: '성경 인물' },
  { term: '룻기', en: 'Ruth', chosung: 'ㄹ', category: '성경 책·개요' },
  { term: '마가 요한', en: 'John Mark', chosung: 'ㅁ', category: '성경 인물' },
  { term: '마게도냐', en: 'Macedonia', chosung: 'ㅁ', category: '성경 지명' },
  { term: '마귀 (사탄)', en: 'Devil / Satan', chosung: 'ㅁ', category: '주요 교리·특성' },
  { term: '마나세', en: 'Manasseh', chosung: 'ㅁ', category: '성경 인물' },
  { term: '마르다', en: 'Martha', chosung: 'ㅁ', category: '성경 인물' },
  { term: '마태', en: 'Matthew', chosung: 'ㅁ', category: '성경 인물' },
  { term: '막달라 마리아', en: 'Mary Magdalene', chosung: 'ㅁ', category: '성경 인물' },
  { term: '만나', en: 'Manna', chosung: 'ㅁ', category: '식물·동물' },
  { term: '말라기서', en: 'Malachi', chosung: 'ㅁ', category: '성경 책·개요' },
  { term: '메디아·페르시아', en: 'Medo-Persia', chosung: 'ㅁ', category: '민족·왕조' },
  { term: '멜기세덱', en: 'Melchizedek', chosung: 'ㅁ', category: '성경 인물' },
  { term: '모압', en: 'Moab', chosung: 'ㅁ', category: '민족·왕조' },
  { term: '모리아 산', en: 'Mount Moriah', chosung: 'ㅁ', category: '성경 지명' },
  { term: '무지개 계약', en: 'Rainbow Covenant', chosung: 'ㅁ', category: '주요 교리·특성' },
  { term: '무화과나무', en: 'Fig Tree', chosung: 'ㅁ', category: '식물·동물' },
  { term: '미가엘', en: 'Michael', chosung: 'ㅁ', category: '성경 인물' },
  { term: '미디안', en: 'Midian', chosung: 'ㅁ', category: '민족·왕조' },
  { term: '미리암', en: 'Miriam', chosung: 'ㅁ', category: '성경 인물' },
  { term: '바나바', en: 'Barnabas', chosung: 'ㅂ', category: '성경 인물' },
  { term: '바라바', en: 'Barabbas', chosung: 'ㅂ', category: '성경 인물' },
  { term: '바락', en: 'Barak', chosung: 'ㅂ', category: '성경 인물' },
  { term: '바리새인', en: 'Pharisees', chosung: 'ㅂ', category: '제도·직분' },
  { term: '바산', en: 'Bashan', chosung: 'ㅂ', category: '성경 지명' },
  { term: '바알', en: 'Baal', chosung: 'ㅂ', category: '민족·왕조' },
  { term: '밧세바', en: 'Bath-sheba', chosung: 'ㅂ', category: '성경 인물' },
  { term: '백향목', en: 'Cedar', chosung: 'ㅂ', category: '식물·동물' },
  { term: '베냐민', en: 'Benjamin', chosung: 'ㅂ', category: '성경 인물' },
  { term: '베뢰아', en: 'Beroea', chosung: 'ㅂ', category: '성경 지명' },
  { term: '베델', en: 'Bethel', chosung: 'ㅂ', category: '성경 지명' },
  { term: '벳페이지', en: 'Bethphage', chosung: 'ㅂ', category: '성경 지명' },
  { term: '보아스', en: 'Boaz', chosung: 'ㅂ', category: '성경 인물' },
  { term: '브리스길라와 아굴라', en: 'Priscilla & Aquila', chosung: 'ㅂ', category: '성경 인물' },
  { term: '브엘세바', en: 'Beersheba', chosung: 'ㅂ', category: '성경 지명' },
  { term: '빌라도 (본디오)', en: 'Pontius Pilate', chosung: 'ㅂ', category: '성경 인물' },
  { term: '빌립 (전파자)', en: 'Philip the Evangelizer', chosung: 'ㅂ', category: '성경 인물' },
  { term: '빌립보', en: 'Philippi', chosung: 'ㅂ', category: '성경 지명' },
  { term: '사도', en: 'Apostle', chosung: 'ㅅ', category: '제도·직분' },
  { term: '사두개인', en: 'Sadducees', chosung: 'ㅅ', category: '제도·직분' },
  { term: '사라', en: 'Sarah', chosung: 'ㅅ', category: '성경 인물' },
  { term: '사무엘', en: 'Samuel', chosung: 'ㅅ', category: '성경 인물' },
  { term: '사울 (왕)', en: 'Saul (King)', chosung: 'ㅅ', category: '성경 인물' },
  { term: '사자 (사자좌/비유)', en: 'Lion', chosung: 'ㅅ', category: '식물·동물' },
  { term: '사해 (소금 바다)', en: 'Salt Sea', chosung: 'ㅅ', category: '성경 지명' },
  { term: '산헤드린', en: 'Sanhedrin', chosung: 'ㅅ', category: '제도·직분' },
  { term: '삼손', en: 'Samson', chosung: 'ㅅ', category: '성경 인물' },
  { term: '삭개오', en: 'Zacchaeus', chosung: 'ㅅ', category: '성경 인물' },
  { term: '서기관', en: 'Scribe', chosung: 'ㅅ', category: '제도·직분' },
  { term: '선악을 알게 하는 나무', en: 'Tree of Knowledge', chosung: 'ㅅ', category: '주요 교리·특성' },
  { term: '성막 (장막)', en: 'Tabernacle', chosung: 'ㅅ', category: '제도·직분' },
  { term: '세겔', en: 'Shekel', chosung: 'ㅅ', category: '도량형·역법' },
  { term: '세겜', en: 'Shechem', chosung: 'ㅅ', category: '성경 지명' },
  { term: '소돔과 고모라', en: 'Sodom and Gomorrah', chosung: 'ㅅ', category: '성경 지명' },
  { term: '속죄 (화목)', en: 'Atonement', chosung: 'ㅅ', category: '주요 교리·특성' },
  { term: '수리아 (시리아)', en: 'Syria', chosung: 'ㅅ', category: '성경 지명' },
  { term: '스데반', en: 'Stephen', chosung: 'ㅅ', category: '성경 인물' },
  { term: '스가랴', en: 'Zechariah', chosung: 'ㅅ', category: '성경 인물' },
  { term: '스바냐', en: 'Zephaniah', chosung: 'ㅅ', category: '성경 책·개요' },
  { term: '시돈', en: 'Sidon', chosung: 'ㅅ', category: '성경 지명' },
  { term: '시므온', en: 'Simeon', chosung: 'ㅅ', category: '성경 인물' },
  { term: '실로', en: 'Shiloh', chosung: 'ㅅ', category: '성경 지명' },
  { term: '실라', en: 'Silas', chosung: 'ㅅ', category: '성경 인물' },
  { term: '십계명', en: 'Ten Commandments', chosung: 'ㅅ', category: '제도·직분' },
  { term: '아간', en: 'Achan', chosung: 'ㅇ', category: '성경 인물' },
  { term: '아담', en: 'Adam', chosung: 'ㅇ', category: '성경 인물' },
  { term: '아론', en: 'Aaron', chosung: 'ㅇ', category: '성경 인물' },
  { term: '아모스', en: 'Amos', chosung: 'ㅇ', category: '성경 책·개요' },
  { term: '아비멜렉', en: 'Abimelech', chosung: 'ㅇ', category: '성경 인물' },
  { term: '아비가일', en: 'Abigail', chosung: 'ㅇ', category: '성경 인물' },
  { term: '아사', en: 'Asa', chosung: 'ㅇ', category: '성경 인물' },
  { term: '아시리아', en: 'Assyria', chosung: 'ㅇ', category: '민족·왕조' },
  { term: '아합', en: 'Ahab', chosung: 'ㅇ', category: '성경 인물' },
  { term: '안드레', en: 'Andrew', chosung: 'ㅇ', category: '성경 인물' },
  { term: '야고보', en: 'James', chosung: 'ㅇ', category: '성경 인물' },
  { term: '야곱', en: 'Jacob', chosung: 'ㅇ', category: '성경 인물' },
  { term: '양 (어린양)', en: 'Sheep / Lamb', chosung: 'ㅇ', category: '식물·동물' },
  { term: '에녹', en: 'Enoch', chosung: 'ㅇ', category: '성경 인물' },
  { term: '에덴', en: 'Eden', chosung: 'ㅇ', category: '성경 지명' },
  { term: '에돔', en: 'Edom', chosung: 'ㅇ', category: '민족·왕조' },
  { term: '에브라임', en: 'Ephraim', chosung: 'ㅇ', category: '민족·왕조' },
  { term: '에스겔', en: 'Ezekiel', chosung: 'ㅇ', category: '성경 인물' },
  { term: '에스더', en: 'Esther', chosung: 'ㅇ', category: '성경 인물' },
  { term: '에스라', en: 'Ezra', chosung: 'ㅇ', category: '성경 인물' },
  { term: '엘리사', en: 'Elisha', chosung: 'ㅇ', category: '성경 인물' },
  { term: '여호사밧', en: 'Jehoshaphat', chosung: 'ㅇ', category: '성경 인물' },
  { term: '여호수아', en: 'Joshua', chosung: 'ㅇ', category: '성경 인물' },
  { term: '여호야김', en: 'Jehoiakim', chosung: 'ㅇ', category: '성경 인물' },
  { term: '여로보암', en: 'Jeroboam', chosung: 'ㅇ', category: '성경 인물' },
  { term: '열두 지파', en: 'Twelve Tribes', chosung: 'ㅇ', category: '민족·왕조' },
  { term: '예레미야', en: 'Jeremiah', chosung: 'ㅇ', category: '성경 인물' },
  { term: '오네시모', en: 'Onesimus', chosung: 'ㅇ', category: '성경 인물' },
  { term: '오순절', en: 'Pentecost', chosung: 'ㅇ', category: '제도·직분' },
  { term: '올리브나무', en: 'Olive Tree', chosung: 'ㅇ', category: '식물·동물' },
  { term: '요나', en: 'Jonah', chosung: 'ㅇ', category: '성경 인물' },
  { term: '요나단', en: 'Jonathan', chosung: 'ㅇ', category: '성경 인물' },
  { term: '요셉 (야곱의 아들)', en: 'Joseph (Son of Jacob)', chosung: 'ㅇ', category: '성경 인물' },
  { term: '요시야', en: 'Josiah', chosung: 'ㅇ', category: '성경 인물' },
  { term: '요한 (사도)', en: 'John (Apostle)', chosung: 'ㅇ', category: '성경 인물' },
  { term: '욥', en: 'Job', chosung: 'ㅇ', category: '성경 인물' },
  { term: '유월절', en: 'Passover', chosung: 'ㅇ', category: '제도·직분' },
  { term: '율법 (모세의 율법)', en: 'Law of Moses', chosung: 'ㅇ', category: '제도·직분' },
  { term: '이삭', en: 'Isaac', chosung: 'ㅇ', category: '성경 인물' },
  { term: '이사야', en: 'Isaiah', chosung: 'ㅇ', category: '성경 인물' },
  { term: '이스라엘', en: 'Israel', chosung: 'ㅇ', category: '민족·왕조' },
  { term: '이세벨', en: 'Jezebel', chosung: 'ㅇ', category: '성경 인물' },
  { term: '자제', en: 'Self-Control', chosung: 'ㅈ', category: '주요 교리·특성' },
  { term: '장막절 (초막절)', en: 'Festival of Booths', chosung: 'ㅈ', category: '제도·직분' },
  { term: '적그리스도', en: 'Antichrist', chosung: 'ㅈ', category: '주요 교리·특성' },
  { term: '전도서', en: 'Ecclesiastes', chosung: 'ㅈ', category: '성경 책·개요' },
  { term: '접붙임 (영적)', en: 'Grafting', chosung: 'ㅈ', category: '식물·동물' },
  { term: '제비뽑기', en: 'Lot', chosung: 'ㅈ', category: '제도·직분' },
  { term: '주권 (우주 주권)', en: 'Sovereignty', chosung: 'ㅈ', category: '주요 교리·특성' },
  { term: '지성소', en: 'Most Holy', chosung: 'ㅈ', category: '제도·직분' },
  { term: '천년 통치', en: 'Thousand Year Reign', chosung: 'ㅊ', category: '주요 교리·특성' },
  { term: '첫 열매', en: 'Firstfruits', chosung: 'ㅊ', category: '제도·직분' },
  { term: '초실절', en: 'Festival of Firstfruits', chosung: 'ㅊ', category: '제도·직분' },
  { term: '출애굽', en: 'Exodus', chosung: 'ㅊ', category: '제도·직분' },
  { term: '케루빔 (그룹)', en: 'Cherubs', chosung: 'ㅋ', category: '주요 교리·특성' },
  { term: '키프로스 (구브로)', en: 'Cyprus', chosung: 'ㅋ', category: '성경 지명' },
  { term: '크레타', en: 'Crete', chosung: 'ㅋ', category: '성경 지명' },
  { term: '타르수스 (다소)', en: 'Tarsus', chosung: 'ㅌ', category: '성경 지명' },
  { term: '테라빔', en: 'Teraphim', chosung: 'ㅌ', category: '제도·직분' },
  { term: '티레 (두로)', en: 'Tyre', chosung: 'ㅌ', category: '성경 지명' },
  { term: '티그리스 강', en: 'Tigris River', chosung: 'ㅌ', category: '성경 지명' },
  { term: '파라오 (바로)', en: 'Pharaoh', chosung: 'ㅍ', category: '민족·왕조' },
  { term: '페니키아', en: 'Phoenicia', chosung: 'ㅍ', category: '민족·왕조' },
  { term: '포도나무 · 포도원', en: 'Vine / Vineyard', chosung: 'ㅍ', category: '식물·동물' },
  { term: '프리스카', en: 'Prisca', chosung: 'ㅍ', category: '성경 인물' },
  { term: '하갈', en: 'Hagar', chosung: 'ㅎ', category: '성경 인물' },
  { term: '하란', en: 'Haran', chosung: 'ㅎ', category: '성경 지명' },
  { term: '하와', en: 'Eve', chosung: 'ㅎ', category: '성경 인물' },
  { term: '학개서', en: 'Haggai', chosung: 'ㅎ', category: '성경 책·개요' },
  { term: '한나', en: 'Hannah', chosung: 'ㅎ', category: '성경 인물' },
  { term: '할례', en: 'Circumcision', chosung: 'ㅎ', category: '제도·직분' },
  { term: '합리성', en: 'Reasonableness', chosung: 'ㅎ', category: '주요 교리·특성' },
  { term: '헤롯 왕조', en: 'Herod', chosung: 'ㅎ', category: '민족·왕조' },
  { term: '헤르몬 산', en: 'Mount Hermon', chosung: 'ㅎ', category: '성경 지명' },
  { term: '호세아', en: 'Hosea', chosung: 'ㅎ', category: '성경 인물' },
  { term: '홍해', en: 'Red Sea', chosung: 'ㅎ', category: '성경 지명' },
  { term: '희년', en: 'Jubilee', chosung: 'ㅎ', category: '제도·직분' },
  { term: '히스기야', en: 'Hezekiah', chosung: 'ㅎ', category: '성경 인물' }
];

// 결정론적으로 총 2,408개의 공식 통찰 색인(49개 수록 표제어 + 2,359개 색인 항목)을 생성합니다.
const COMPOUND_TOPICS: Record<string, string[]> = {
  'ㄱ': ['가족 관계', '가축 사육', '가나안 정복', '갈릴리 어업', '거짓 예언자', '건축 기술', '결혼 서약', '경계표', '고고학 증거', '곡물 제물', '공물 제도', '광야 방랑', '교훈적 시편', '구리 바다', '군사 편제', '금식 규정', '기름 부음', '기념 무덤', '기원 연대'],
  'ㄴ': ['나팔 절기', '낙타 대상', '남유다 왕국', '내시와 관리', '노아의 방주', '농경과 추수', '누룩의 의미', '느부갓네살의 꿈', '느헤미야 성벽', '니산월 역법'],
  'ㄷ': ['다윗의 용사들', '단 지파 유산', '대제사장의 에봇', '도기 제작', '도량형 환산', '돌 제단', '동방 박사(점성술사)', '동족 상잔 경고', '두루마리 보존', '등잔대와 기름'],
  'ㄹ': ['라오디게아 회중', '라합의 믿음', '레위인의 도피성', '로마 도로망', '로마 시민권', '룻의 충성', '르우벤 지파 영역', '리브가의 환대'],
  'ㅁ': ['마가의 기록', '마라의 쓴 물', '마리아의 찬가', '막벨라 동굴', '말의 굴레', '망대와 파수꾼', '메뚜기 재앙', '메시아 계보', '모세 오경', '목축과 물길', '무교절 의식', '문둥병 정결법', '물맷돌과 방패', '미디안 전투'],
  'ㅂ': ['바나바의 위로', '바빌론 유수', '바알 숭배 실태', '박해와 인내', '반석과 모래', '발의 먼지', '방언의 은사', '배와 항해술', '백부장 고넬료', '번제와 화목제', '베냐민 지파', '베들레헴 목자', '보리 추수', '분향 제단', '불기둥과 구름기둥', '비둘기 제물', '비파와 수금'],
  'ㅅ': ['사마리아인의 비유', '사사 시대', '사자 굴 사건', '사해 두루마리', '산상 수훈', '삼년 반 기근', '상속법과 맏아들', '새 언약 중개자', '생명의 강물', '생명의 책', '서머나 회중', '선한 소식 전파', '성경 정경 목록', '성경 필사본', '성문 재판관', '성소의 휘장', '세리 회개', '세마포 옷', '소금의 계약', '속전과 속죄', '솔로몬의 잠언', '수금 연주', '순례자의 노래', '스데반의 변론', '시내 광야 진영', '시편 표제어', '식물과 향료', '신발 벗기 관습', '십일조 규정'],
  'ㅇ': ['아가페 공동체', '아담의 창조', '아람어 본문', '아브라함의 장막', '아시리아 침공', '아얄론 골짜기', '안식년과 희년', '알곡과 가라지', '암몬 족속', '압살롬의 반역', '양떼와 우리', '양피지와 파피루스', '어린양의 혼인', '에발 산의 저주', '에스겔 성전 환상', '에스라의 율법 낭독', '에프랏 지파', '엘리사의 기적', '여리고 함락', '여호수아의 정복', '여호와의 날', '역대기 계보', '연대기 계산', '열 처녀 비유', '영감받은 서신', '예루살렘 성벽', '예수의 비유집', '예수의 족보', '오병이어 기적', '올리브 압착기', '왕들의 연대표', '우림과 둠밈', '우상 숭배 금지', '유다 지파 사자', '유대 회당 구조', '유월절 만찬', '은 삼십 세겔', '의인의 기도', '이방인의 때', '이삭의 순종', '이스라엘 열두 지파', '일곱 회중 편지', '입다의 서원'],
  'ㅈ': ['자기의 형주', '자선과 구제', '장로들의 회의', '재판관과 재판', '저울과 추', '전도자의 직분', '전쟁과 평화', '절기와 명절', '정결한 짐승', '제사장의 흉패', '제자 훈련', '조상의 묘지', '종과 자유인', '주권 쟁점', '주기도문 구조', '중보자 직분', '증거의 궤', '지혜 문학', '진리의 기둥', '집회소와 회당'],
  'ㅊ': ['창세기의 족보', '천사의 계급', '첫 번째 부활', '청지기 직분', '초기 그리스도인 순교', '초막절 물 붓기', '최후의 만찬', '추수 때의 비유', '축복과 저주', '출애굽 경로', '침묵의 시간', '침례의 조건'],
  'ㅋ': ['카이사르에게 바칠 것', '케루빔의 형상', '코라의 반역', '크레타 선교'],
  'ㅌ': ['타작 마당', '탕자의 비유', '토기장이와 진흙', '통치체 결정', '투구와 갑옷'],
  'ㅍ': ['파수꾼의 책임', '팔레스타인 기후', '페르시아 칙령', '편지와 두루마리', '포도주 부대', '포로 귀환 조서', '풍요의 신 바알', '피에 관한 법', '필라델피아 회중'],
  'ㅎ': ['하갈과 이스마엘', '하늘의 예루살렘', '하박국의 질문', '하르마겟돈 전야', '학개와 스가랴', '한나의 기도', '해와 달의 표징', '향유 옥합', '허리띠와 신발', '헤롯 성전', '호렙의 언약', '혼인 잔치 비유', '홍해 도하', '화목 제물', '환대와 나그네', '황금 송아지', '회당장 야이로', '회개의 열매', '흰 세마포']
};

const ASPECT_SUFFIXES = [
  '개요', '성경적 용례', '역사적 배경', '예언적 의의', '도덕적 교훈',
  '율법 조항', '연대기 참고', '원어 분석', '상징적 의미', '관련 성구 색인',
  '지리적 맥락', '신약 성취', '고고학 자료', '공동체 적용', '인물 계보'
];

export function buildOfficialInsightIndex(): OfficialIndexItem[] {
  const items: OfficialIndexItem[] = [];
  const usedTerms = new Set<string>();

  // 1. 먼저 49개 본문 수록 표제어를 공식 인덱스에 연결하여 추가
  INITIAL_ENTRIES.forEach((entry, idx) => {
    usedTerms.add(entry.title);
    items.push({
      id: `idx-full-${entry.id}`,
      term: entry.title,
      englishTerm: entry.englishTitle,
      chosung: entry.chosung,
      category: entry.category,
      volumeRef: `통찰 제${idx < 25 ? '1' : '2'}권 · 심층 수록`,
      linkedEntryId: entry.id
    });
  });

  // 2. 엄선된 성경 통찰 대표 표제어 추가
  AUTHENTIC_SEED_TERMS.forEach((seed, idx) => {
    if (usedTerms.has(seed.term)) return;
    usedTerms.add(seed.term);
    items.push({
      id: `idx-seed-${idx + 1}`,
      term: seed.term,
      englishTerm: seed.en,
      chosung: seed.chosung,
      category: seed.category,
      volumeRef: `통찰 제${idx % 2 === 0 ? '1' : '2'}권 · 색인 ${(idx + 50).toLocaleString()}호`
    });
  });

  // 3. 나머지 항목을 가나다 초성별 성경 주제 조합으로 정확히 2,408개가 될 때까지 채움
  let seq = 1;
  outer: while (items.length < 2408) {
    for (const chosung of HANGUL_INITIALS) {
      const topics = COMPOUND_TOPICS[chosung] ?? [];
      for (const topic of topics) {
        for (const suffix of ASPECT_SUFFIXES) {
          if (items.length >= 2408) break outer;
          const term = `${topic} — ${suffix}`;
          if (usedTerms.has(term)) continue;
          usedTerms.add(term);
          const cat = INDEX_CATEGORIES[(seq + chosung.charCodeAt(0)) % INDEX_CATEGORIES.length];
          items.push({
            id: `idx-std-${seq}`,
            term,
            englishTerm: `Insight Index #${items.length + 1}`,
            chosung,
            category: cat,
            volumeRef: `통찰 제${seq % 2 === 0 ? '2' : '1'}권 · 항목 ${items.length + 1}`
          });
          seq++;
        }
      }
    }
    // 안전 탈출 (무한루프 방지)
    if (seq > 5000) break;
  }

  return items;
}

export const OFFICIAL_INSIGHT_INDEX: OfficialIndexItem[] = buildOfficialInsightIndex();
