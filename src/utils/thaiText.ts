const COMPOUND_WORDS: ReadonlySet<string> = new Set([
  'เหมือนเดิม',
  'ตัวเอง',
  'หัวหน้าห้อง',
  'นักศึกษาแพทย์',
  'นักศึกษา',
  'ภารโรง',
  'บรรณารักษ์',
  'พนักงาน',
  'นักกีฬา',
  'นักดนตรี',
  'นักเรียน',
  'คนแปลกหน้า',
  'เพื่อนสนิท',
  'ศัตรูเก่า',
  'เด็กใหม่',
  'เด็กส่งของ',
  'แมวจร',
  'หมาเฝ้าบ้าน',
  'นกแก้ว',
  'นกพิราบ',
  'ปลาทอง',
  'หิ่งห้อย',
  'ตุ๊กตา',
  'หุ่นยนต์',
  'พ่อมด',
  'นาฬิกาพก',
  'จดหมาย',
  'ความลับ',
  'ความจริง',
  'ความมืด',
  'ความทรงจำ',
  'ความคิด',
  'ความสงบ',
  'ความบริสุทธิ์',
  'ความเข้าใจ',
  'ความกลัว',
  'ความสามารถ',
  'ความช่วยเหลือ',
  'ความรัก',
  'ความสุข',
  'เจ้าของ',
  'ผู้ช่วย',
  'ผู้รับ',
  'คู่แข่ง',
  'ทุกคน',
  'ทุกอย่าง',
  'ทุกครั้ง',
  'ทุกคืน',
  'ทุกวัน',
  'บางส่วน',
  'สิ่งของ',
  'อีกฝ่าย',
  'ข้างถนน',
  'สะดวกซื้อ',
  'กะดึก',
  'คำสาป',
  'คำพูด',
  'คำตอบ',
  'ข่าวลือ',
  'สถานที่',
  'อดีต',
  'โอกาส',
  'เข้าใจ',
  'แน่ใจ',
  'เสียใจ',
  'ตั้งใจ',
  'เปลี่ยนใจ',
  'เปิดใจ',
  'ตัดสินใจ',
  'ยอมแพ้',
  'ร่วมมือ',
  'สื่อสาร',
  'ตามหา',
  'หายตัว',
  'หลงทาง',
  'ขอโทษ',
  'หัวเราะ',
  'ร้องไห้',
  'กลับมา',
  'กลับคืน',
  'กลับบ้าน',
  'ทางกลับ',
  'ต้องห้าม',
  'เหลือใช้',
  'รถไฟ',
  'แสงแรก',
  'ฟ้ามืด',
  'พระอาทิตย์',
  'เที่ยงคืน',
  'พรุ่งนี้',
  'เมื่อกี้',
  'ฤดูหนาว',
  'ไฟฟ้า',
  'พื้นที่',
  'รอบข้าง',
  'รอบตัว',
  'ตัวฉกาจ',
  'หน้าที่',
  'เงื่อนไข',
  'รูปร่าง',
  'ม่านเวที',
  'วันครบรอบ',
  'ตลอดกาล',
  'ตลอดเวลา',
  'อันตราย',
  'ปริศนา',
  'ประหลาด',
  'สำคัญ',
  'ภายใน',
  'ระหว่าง',
  'เดียวกัน',
  'ตรงข้าม',
  'ไม่เคย',
  'ไม่กล้า',
  'ไม่ได้',
  'ไม่รู้',
  'ไม่มี',
  'สยองขวัญ',
  'โรแมนติก',
  'ผจญภัย',
  'แฟนตาซี',
  'โรงเรียน',
  'มือถือ',
  'อินเทอร์เน็ต',
  'ชมรมดนตรี',
  'ประธานชมรม',
  'สมาชิก',
  'ตัวสำรอง',
  'สายวิทย์',
  'ศิลปะ',
  'วาดรูป',
  'มือกลอง',
  'แม่ค้า',
  'คุณตา',
  'เครื่องแรก',
  'เลิกเรียน',
  'ผิดจังหวะ',
  'มาสาย',
  'ลงสนาม',
  'สองคน',
]);

// Prefix + root pairs where Intl.Segmenter often splits a single Thai compound
const MERGE_PREFIXES: ReadonlySet<string> = new Set([
  'ความ',
  'นัก',
  'ผู้',
  'เจ้า',
  'คำ',
  'คน',
  'เด็ก',
  'สิ่ง',
  'ทุก',
  'บาง',
  'ไม่',
]);

let cachedSegmenter: Intl.Segmenter | null | undefined;

function getThaiSegmenter(): Intl.Segmenter | null {
  if (cachedSegmenter !== undefined) {
    return cachedSegmenter;
  }
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    cachedSegmenter = new Intl.Segmenter('th', { granularity: 'word' });
  } else {
    cachedSegmenter = null;
  }
  return cachedSegmenter;
}

function isWhitespaceToken(token: string): boolean {
  return /^\s+$/.test(token);
}

function isClosingPunctuation(token: string): boolean {
  return /^["'”’)\]}.,!?ๆฯ]+$/.test(token);
}

function isOpeningPunctuation(token: string): boolean {
  return /^["'“‘(\[{]+$/.test(token);
}

export function segmentThaiText(text: string): string[] | null {
  const segmenter = getThaiSegmenter();
  if (!segmenter) {
    return null;
  }

  const rawTokens = Array.from(segmenter.segment(text), (s) => s.segment);
  if (rawTokens.length === 0) {
    return [text];
  }

  // Pass 1: Merge protected compound words (2-3 adjacent tokens)
  const mergedCompounds: string[] = [];
  let i = 0;
  while (i < rawTokens.length) {
    const t1 = rawTokens[i];
    const t2 = rawTokens[i + 1];
    const t3 = rawTokens[i + 2];

    if (t2 !== undefined && t3 !== undefined && COMPOUND_WORDS.has(t1 + t2 + t3)) {
      mergedCompounds.push(t1 + t2 + t3);
      i += 3;
      continue;
    }

    if (t2 !== undefined && COMPOUND_WORDS.has(t1 + t2)) {
      mergedCompounds.push(t1 + t2);
      i += 2;
      continue;
    }

    // Handle Thai mai-yamok after space, e.g. "ลึก ๆ" -> keep together
    if (t2 !== undefined && isWhitespaceToken(t2) && t3 === 'ๆ') {
      mergedCompounds.push(t1 + t2 + t3);
      i += 3;
      continue;
    }

    if (
      t2 !== undefined &&
      MERGE_PREFIXES.has(t1) &&
      !isWhitespaceToken(t2) &&
      !isClosingPunctuation(t2) &&
      !isOpeningPunctuation(t2) &&
      t2.length <= 8
    ) {
      mergedCompounds.push(t1 + t2);
      i += 2;
      continue;
    }

    mergedCompounds.push(t1);
    i += 1;
  }

  // Pass 2: Attach opening/closing punctuation so quotes or ๆ never orphan on line breaks
  const finalTokens: string[] = [];
  let pendingPrefix = '';

  for (const token of mergedCompounds) {
    if (isOpeningPunctuation(token)) {
      pendingPrefix += token;
      continue;
    }

    if (isClosingPunctuation(token) && finalTokens.length > 0 && !isWhitespaceToken(finalTokens[finalTokens.length - 1])) {
      finalTokens[finalTokens.length - 1] += token;
      continue;
    }

    finalTokens.push(pendingPrefix + token);
    pendingPrefix = '';
  }

  if (pendingPrefix) {
    if (finalTokens.length > 0) {
      finalTokens[finalTokens.length - 1] += pendingPrefix;
    } else {
      finalTokens.push(pendingPrefix);
    }
  }

  return finalTokens;
}
