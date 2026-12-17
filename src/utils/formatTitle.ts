// src/utils/formatTitle.ts

const LOWERCASE_WORDS = new Set([
  'e',
  'de',
  'da',
  'do',
  'dos',
  'das',
  'o',
  'a',
  'os',
  'as',
  'com',
  'em',
  'no',
  'na',
  'nos',
  'nas',
  'por',
  'para',
]);

const EXACT_NAME_OVERRIDES: Record<string, string> = {
  'trolls': 'Trolls',
  'shrek e sua turma': 'Shrek e Sua Turma',
  'a turma do madagascar': 'A Turma do Madagascar',
};

function capitalizeToken(token: string, isFirstWord: boolean): string {
  if (!token) return token;

  // Preserva palavras compostas por hífen (ex: "2d", "3d", "4d" no final)
  if (/^\d+[dD]$/.test(token)) {
    return token.toUpperCase();
  }

  const lower = token.toLowerCase();
  if (!isFirstWord && LOWERCASE_WORDS.has(lower)) {
    return lower;
  }

  return lower.charAt(0).toLocaleUpperCase('pt-BR') + lower.slice(1);
}

export function formatTitlePtBr(rawName: string): string {
  const cleaned = rawName.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';

  const override = EXACT_NAME_OVERRIDES[cleaned.toLocaleLowerCase('pt-BR')];
  if (override) return override;

  const words = cleaned.split(' ');
  return words
    .map((word, wordIdx) => {
      const hyphenParts = word.split('-');
      return hyphenParts
        .map((part, partIdx) => capitalizeToken(part, wordIdx === 0 && partIdx === 0))
        .join('-');
    })
    .join(' ');
}

export function formatMeetAndGreetName(rawName: string): string {
  const withoutPrefix = rawName
    .trim()
    .replace(/^(fotos\s+com|encontro\s+com|fotos)\s+/i, '')
    .trim();

  return formatTitlePtBr(withoutPrefix || rawName);
}

export function formatShowName(rawName: string): string {
  return formatTitlePtBr(rawName);
}