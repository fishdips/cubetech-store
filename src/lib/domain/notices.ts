// Messages shown after an admin action redirects back to a list (?notice=created). The URL only
// carries a code; the text comes from a fixed set, so a crafted link can't show its own words.

type RawParams = Record<string, string | string[] | undefined>;

export function readNotice(notices: Readonly<Record<string, string>>, params: RawParams) {
  const code = Array.isArray(params.notice) ? params.notice[0] : params.notice;
  return code && Object.hasOwn(notices, code) ? notices[code] : null;
}
