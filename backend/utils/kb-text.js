/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：utils/kb-text.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库文件解析与检索工具（零第三方依赖）。
 *       1. docx / pptx 本质是 ZIP 容器，这里用 Node 内置 zlib 手写 ZIP 中央目录解析，
 *          取出 document.xml / slideN.xml 后去标签得到纯文本；
 *       2. txt / md / csv 直接按 UTF-8 解码；
 *       3. 旧版 .doc / .ppt 为 OLE 复合文档，正文多为 UTF-16LE 编码，
 *          这里用「可读字符连续段」扫描做启发式提取，提取质量不足时提示另存为新格式；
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
   二、旧版 Office（.doc / .ppt）启发式文本提取
   ============================================================ */

/** OLE 复合文档文件头（D0 CF 11 E0 A1 B1 1A E1） */
const ZHAO_OLE_SIGNATURE = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);

/** OLE 目录项等元数据行，提取后需要剔除 */
const ZHAO_OLE_NOISE = /^(Root Entry|SummaryInformation|DocumentSummaryInformation|WordDocument|PowerPoint Document|Normal\.dotm|CompObj|Ole|ObjectPool|Pictures|Current User|0Table|1Table|WpsCustomData|Data|WordDocument)$/;

/**
 * 中文高频字（Top 200）：用于区分「真中文正文」与「8 位文本被误按 UTF-16 解码出的伪汉字」。
 * 误判出的字符多是 匀 / 甀 / 洀 这类生僻字，高频字占比极低。
 */
const ZHAO_COMMON_CHARS = new Set(
  ('的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天政四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质气第向道命此变条只没结解问意建月公无系军很情者最立代想已通并提直题党程展五果料象员革位入常文总次品式活设及管特件长求老头基资边流路级少图山统接知较将组见计别她手角期根论运农指几九区强放决西被干做必战先回则任取据处队南给色光门即保治北造百规热领七海口东导器压志世金增争济阶油思术极交受联什认六共权收证改清己美再采转更单风切打白教速花带安场身车例真务具万每目至达走积示议声报斗完类八离华名确才科张信马节话米整空元况今集温传土许步群广石记需段研界拉林律叫且究观越织装影算低持音众书布复容儿须际商非验连断深难近矿千周委素技备半办青省列习响约支般史感劳便团往酸历市克何除消构府称太准精值号率族维划选标写存候毛亲快效斯院查江型眼王按格养易置派层片始却专状育厂京识适属圆包火住调满县局照参红细引听该铁价严龙飞'
    .split('')
));

/** 判断某个 UTF-16 码元是否属于可读文本 */
function zhaoIsTextUnit(unit) {
  return unit === 0x09 || unit === 0x0a || unit === 0x0b || unit === 0x0c || unit === 0x0d || unit === 0x07
    || (unit >= 0x20 && unit <= 0x7e)
    || (unit >= 0x4e00 && unit <= 0x9fff)
    || (unit >= 0x3000 && unit <= 0x303f)
    || (unit >= 0xff00 && unit <= 0xff65)
    || (unit >= 0x2010 && unit <= 0x2027);
}

/** 把可读码元转为实际字符：段落 / 换行 / 表格单元格标记换行处理 */
function zhaoUnitToChar(unit) {
  if (unit === 0x0d || unit === 0x0b || unit === 0x0c || unit === 0x07) {
    return '\n';
  }
  return String.fromCharCode(unit);
}

/**
 * 从二进制中扫描连续 UTF-16LE 可读字符段
 * @param {Buffer} buffer 文件二进制
 * @param {number} offset 起始字节偏移（0 或 1，兼容对齐偏移）
 */
function zhaoScanUtf16(buffer, offset) {
  const lines = [];
  let run = '';
  let cjk = 0;
  let common = 0;
  for (let i = offset; i + 1 < buffer.length; i += 2) {
    const unit = buffer.readUInt16LE(i);
    if (zhaoIsTextUnit(unit)) {
      run += zhaoUnitToChar(unit);
      if (unit >= 0x4e00 && unit <= 0x9fff) {
        cjk += 1;
        if (ZHAO_COMMON_CHARS.has(String.fromCharCode(unit))) {
          common += 1;
        }
      }
    } else {
      if (run.replace(/\s/g, '').length >= 6) {
        lines.push(run);
      }
      run = '';
    }
  }
  if (run.replace(/\s/g, '').length >= 6) {
    lines.push(run);
  }
  return { text: lines.join('\n'), cjk, common, runs: lines.length };
}

/** 去掉 OLE 目录、WPS 授权串等噪声行，并整理空白 */
function zhaoCleanLegacyText(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !ZHAO_OLE_NOISE.test(line))
    .filter((line) => !/^(WPS Office_|KSO|eyJ[A-Za-z0-9+/=]{20,}|[0-9A-F]{32}$)/.test(line))
    .filter((line) => !/^\d{4}-[\d.]+$/.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * 解析旧版 .doc / .ppt：正文多为 UTF-16LE，按可读字符连续段扫描后拼接，
 * 再用「汉字 / 字母 / 数字占比」做质量门限，质量不足则提示用户另存为新格式。
 * @param {Buffer} buffer 文件二进制
 * @param {string} ext 扩展名 doc / ppt
 * @returns {string} 提取出的正文
 */
function zhaoExtractLegacyOffice(buffer, ext) {
  if (!buffer.subarray(0, 8).equals(ZHAO_OLE_SIGNATURE)) {
    throw new Error(`该 .${ext} 文件不是标准的 Office 97-2003 二进制格式，请另存为 .${ext}x 后上传`);
  }

  // 两种字节对齐都试一遍，以「中文高频字」数量为主要判据（可排除 8 位文本被误判成伪汉字）
  const even = zhaoScanUtf16(buffer, 0);
  const odd = zhaoScanUtf16(buffer, 1);
  const best = even.common >= odd.common ? even : odd;
  const text = zhaoCleanLegacyText(best.text);

  const compact = text.replace(/\s/g, '');
  const meaningful = (text.match(/[\u4e00-\u9fa5A-Za-z0-9]/g) || []).length;
  const ratio = compact.length ? meaningful / compact.length : 0;
  const cjk = best.cjk;
  const commonRatio = cjk ? best.common / cjk : 0;

  if (compact.length < 80 || ratio < 0.6 || (cjk > 20 && commonRatio < 0.06)) {
    throw new Error(`无法从该 .${ext} 中可靠提取文字（可能是扫描件、加密或 8 位压缩存储），请在 Office 中另存为 .${ext}x 后上传`);
  }
  return text;
}

/* ============================================================
   三、统一解析入口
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
    text = zhaoExtractLegacyOffice(buffer, 'doc');
  } else if (ext === 'ppt') {
    text = zhaoExtractLegacyOffice(buffer, 'ppt');
  } else if (ext === 'pdf') {
    throw new Error('PDF 为二进制格式，当前解析器支持 doc / docx / ppt / pptx / txt / md，请先转为 txt 或 docx 后上传');
  } else {
    throw new Error(`不支持的文件类型 .${ext || '未知'}，请上传 doc / docx / ppt / pptx / txt / md 文件`);
  }

  text = String(text || '').replace(/\r/g, '').trim();
  if (!text) {
    throw new Error('文件解析后没有文字内容，无法加入知识库');
  }
  return { text, fileType: ext, charCount: text.length };
}

/* ============================================================
   四、文本切块（RAG 检索片段）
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
   五、检索打分（关键词命中）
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
  zhaoExtractLegacyOffice,
  zhaoFileExt,
  zhaoChunkText,
  zhaoKeywords,
  zhaoScoreChunk
};
