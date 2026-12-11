/** 받침 있으면 withBatchim, 없으면 without. 예: josa("지민", "이랑", "랑") → "지민이랑" */
export function josa(word: string, withBatchim: string, without: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const hasBatchim = code >= 0 && code <= 11171 && code % 28 !== 0;
  return word + (hasBatchim ? withBatchim : without);
}
