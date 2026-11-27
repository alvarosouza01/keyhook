export const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().trim();

export function matchesKeyword(comment: string, keyword: string) {
  const c = normalize(comment);
  const k = normalize(keyword);
  if (!k) return false;
  const esc = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^A-Z0-9])${esc}([^A-Z0-9]|$)`).test(c);
}
