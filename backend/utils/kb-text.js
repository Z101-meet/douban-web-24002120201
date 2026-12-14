/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：utils/kb-text.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库文件解析与检索工具（零第三方依赖）。
 *       1. docx / pptx 本质是 ZIP 容器，这里用 Node 内置 zlib 手写 ZIP 中央目录解析，
 *          取出 document.xml / slideN.xml 后去标签得到纯文本；
 *       2. txt / md / csv 直接按 UTF-8 解码；
 *       3. 旧版 .doc 与 .pdf 为二进制格式，给出「请另存为 docx 或 txt」的明确提示；
 *       4. 文本切块（按段落 + 句子重叠）与大模型检索用的关键词打分。
 */
const zlib = require('zlib');

/* ============================================================
   一、ZIP 容器解析（docx / pptx）
   ============================================================ */

/**
 * 读取 ZIP 中央目录，返回条目读取器
 * @param {Buffer} buffer 文件二进制
 */
function zhaoReadZip(buffer) {
  // 从尾部向前查找 EOCD（结束于中央目录记录）签名 0x06054b50
  let eocd = -1;
  const minPos = Math.max(0, buffer.length - 66000);
  for (let i = buffer.length - 22; i >= minPos; i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd === -1) {
    throw new Error('文件不是有效的 ZIP 容器，可能已损坏或扩展名不正确');
  }

  const count = buffer.readUInt16LE(eocd + 10);
  const directoryOffset = buffer.readUInt32LE(eocd + 16);
  const entries = new Map();

  let pointer = directoryOffset;
  for (let i = 0; i < count; i += 1) {
    if (pointer + 46 > buffer.length || buffer.readUInt32LE(pointer) !== 0x02014b50) {
      break;
    }
    const method = buffer.readUInt16LE(pointer + 10);
    const compressedSize = buffer.readUInt32LE(pointer + 20);
    const nameLength = buffer.readUInt16LE(pointer + 28);
    const extraLength = buffer.readUInt16LE(pointer + 30);
    const commentLength = buffer.readUInt16LE(pointer + 32);
    const localOffset = buffer.readUInt32LE(pointer + 42);
    const name = buffer.toString('utf8', pointer + 46, pointer + 46 + nameLength);
    entries.set(name, { method, compressedSize, localOffset });
    pointer += 46 + nameLength + extraLength + commentLength;
  }

  return {
    names: [...entries.keys()],
    /**
     * 读取并解压指定条目
     * @param {string} name ZIP 内路径
     * @returns {Buffer|null}
     */
    read(name) {
      const entry = entries.get(name);
      if (!entry) {
        return null;
      }
      const local = entry.localOffset;
      if (buffer.readUInt32LE(local) !== 0x04034b50) {
        throw new Error('ZIP 本地文件头损坏，无法解析');
      }
      const nameLength = buffer.readUInt16LE(local + 26);
      const extraLength = buffer.readUInt16LE(local + 28);
      const start = local + 30 + nameLength + extraLength;
      const raw = buffer.subarray(start, start + entry.compressedSize);
      if (entry.method === 0) {
        return raw;
      }
      if (entry.method === 8) {
        return zlib.inflateRawSync(raw);
      }
      throw new Error(`暂不支持该压缩方式（method=${entry.method}）`);
    }
  };
}

/** Office 的 XML 文本抽取：段落换行、制表符、去标签、反转义 */
function zhaoXmlToText(xml) {
  return xml
    .replace(/<w:tab[^>]*\/>/g, '\t')
    .replace(/<a:br[^>]*\/>/g, '\n')
    .replace(/<w:br[^>]*\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<\/a:p>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** 解析 docx：正文在 word/document.xml */
function zhaoExtractDocx(buffer) {
  const zip = zhaoReadZip(buffer);
  const main = zip.read('word/document.xml');
  if (!main) {
    throw new Error('docx 中未找到正文（word/document.xml），请确认文件是否为 Word 文档');
  }
  const text = zhaoXmlToText(main.toString('utf8'));
  if (!text) {
    throw new Error('docx 正文为空，没有可入库的文字内容');
  }
  return text;
}

/** 解析 pptx：逐页读取 ppt/slides/slideN.xml，按页码顺序合并 */
function zhaoExtractPptx(buffer) {
  const zip = zhaoReadZip(buffer);
  const slides = zip.names
    .map((name) => {
      const matched = name.match(/^ppt\/slides\/slide(\d+)\.xml$/);
      return matched ? { name, index: Number(matched[1]) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.index - b.index);

  if (!slides.length) {
    throw new Error('pptx 中未找到幻灯片内容，请确认文件是否为 PowerPoint 文档');
  }

  const parts = [];
  for (const slide of slides) {
    const content = zip.read(slide.name);
    const text = content ? zhaoXmlToText(content.toString('utf8')) : '';
    if (text) {
      parts.push(`【第 ${slide.index} 页】 ${text}`);
    }
  }
  if (!parts.length) {
    throw new Error('pptx 每页都没有文字内容（可能全部是图片）');
  }
  return parts.join('\n');
}

/* ============================================================
   二、统一解析入口
   ============================================================ */

const ZHAO_TEXT_EXTENSIONS = ['txt', 'md', 'markdown', 'csv', 'log', 'json'];

/**
 * 从文件名取扩展名
 * @param {string} fileName
 */
function zhaoFileExt(fileName) {
  const matched = String(fileName || '').toLowerCase().match(/\.([a-z0-9]+)$/);
  return matched ? matched[1] : '';
}

/**
 * 解析知识库文件为纯文本
 * @param {Buffer} buffer 文件二进制
 * @param {string} fileName 原始文件名（用于判断类型）
 * @returns {{ text: string, fileType: string, charCount: number }}
 */
function zhaoExtractText(buffer, fileName) {
  const ext = zhaoFileExt(fileName);
  let text = '';

  if (ZHAO_TEXT_EXTENSIONS.includes(ext)) {
    text = buffer.toString('utf8').replace(/^\uFEFF/, '');
  } else if (ext === 'docx') {
    text = zhaoExtractDocx(buffer);
  } else if (ext === 'pptx') {
    text = zhaoExtractPptx(buffer);
  } else if (ext === 'doc') {
    throw new Error('旧版 .doc 是二进制格式，请在 Word 中「另存为」.docx 后再上传');
  } else if (ext === 'pdf') {
    throw new Error('PDF 为二进制格式，当前解析器支持 docx / pptx / txt / md，请先转为 txt 或 docx 后上传');
  } else if (ext === 'ppt') {
    throw new Error('旧版 .ppt 是二进制格式，请在 PowerPoint 中「另存为」.pptx 后再上传');
  } else {
    throw new Error(`不支持的文件类型 .${ext || '未知'}，请上传 docx / pptx / txt / md 文件`);
  }

  text = String(text || '').replace(/\r/g, '').trim();
  if (!text) {
    throw new Error('文件解析后没有文字内容，无法加入知识库');
  }
  return { text, fileType: ext, charCount: text.length };
}

/* ============================================================
   三、文本切块（RAG 检索片段）
   ============================================================ */

/** 把超长句子按长度硬切，避免单块过大 */
function zhaoSplitLong(segment, size) {
  const parts = [];
  for (let i = 0; i < segment.length; i += size) {
    parts.push(segment.slice(i, i + size));
  }
  return parts;
}

/**
 * 文本切块：按段落聚合成固定长度的小块，块与块之间保留少量重叠，便于检索命中
 * @param {string} text 已解析的纯文本
 * @param {number} size 每块目标字数
 * @param {number} overlap 重叠字数
 * @returns {string[]}
 */
function zhaoChunkText(text, size = 260, overlap = 40) {
  const paragraphs = String(text || '')
    .replace(/\r/g, '')
    .split(/\n+/)
    .map((item) => item.trim())
    .filter(Boolean);

  // 先按句号等切句，超长句再硬切
  const sentences = [];
  for (const paragraph of paragraphs) {
    const pieces = paragraph.split(/(?<=[。！？；!?;])/).map((item) => item.trim()).filter(Boolean);
    for (const piece of pieces) {
      if (piece.length > size) {
        sentences.push(...zhaoSplitLong(piece, size));
      } else {
        sentences.push(piece);
      }
    }
  }

  const chunks = [];
  let buffer = '';
  for (const sentence of sentences) {
    if (buffer && buffer.length + sentence.length > size) {
      chunks.push(buffer);
      // 用上一块尾部做重叠，保证跨块内容也能被检索到
      buffer = buffer.slice(Math.max(0, buffer.length - overlap));
    }
    buffer += sentence;
  }
  if (buffer.trim()) {
    chunks.push(buffer.trim());
  }
  return chunks;
}

/* ============================================================
   四、检索打分（关键词命中）
   ============================================================ */

const ZHAO_STOP_WORDS = new Set([
  '什么', '怎么', '如何', '可以', '请问', '一下', '我们', '这个', '那个', '是否',
  '哪些', '多少', '为什', '帮我', '告诉', '介绍', '相关', '内容', '问题', '没有'
]);

/**
 * 把问题拆成检索关键词：英文/数字整词 + 中文二元组
 * @param {string} question
 * @returns {string[]}
 */
function zhaoKeywords(question) {
  const lower = String(question || '').toLowerCase();
  const words = new Set();

  (lower.match(/[a-z0-9_.]{2,}/g) || []).forEach((word) => words.add(word));

  const chinese = lower.replace(/[^\u4e00-\u9fa5]/g, ' ');
  chinese.split(/\s+/).filter(Boolean).forEach((segment) => {
    if (segment.length === 2) {
      words.add(segment);
      return;
    }
    for (let i = 0; i < segment.length - 1; i += 1) {
      words.add(segment.slice(i, i + 2));
    }
  });

  return [...words].filter((word) => !ZHAO_STOP_WORDS.has(word));
}

/**
 * 计算一条片段与问题的匹配得分
 * @param {string} content 片段内容
 * @param {string[]} keywords 关键词列表
 * @param {string} question 原始问题
 */
function zhaoScoreChunk(content, keywords, question) {
  const text = String(content || '').toLowerCase();
  let score = 0;
  for (const keyword of keywords) {
    let index = text.indexOf(keyword);
    while (index !== -1) {
      score += keyword.length >= 2 ? 1 : 0.5;
      index = text.indexOf(keyword, index + keyword.length);
    }
  }
  // 问题整体出现在片段中，额外加权
  const questionText = String(question || '').trim().toLowerCase();
  if (questionText.length >= 4 && text.includes(questionText)) {
    score += 6;
  }
  return score;
}

module.exports = {
  zhaoReadZip,
  zhaoExtractText,
  zhaoFileExt,
  zhaoChunkText,
  zhaoKeywords,
  zhaoScoreChunk
};
