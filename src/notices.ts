import { t } from "./i18n.js";

// What the server says about a site that is not live yet. The fields come
// from sites.create, sites.publish, sites.versions and account.whoami.
export interface SiteNotices {
  preview_url?: string;
  payment_required?: boolean;
  waiting_for_payment?: boolean;
  subscription_url?: string;
}

export function noticeLines(data: SiteNotices | undefined): string[] {
  if (!data) return [];
  const lines: string[] = [];
  if (data.preview_url) lines.push(t("preview_line", { url: data.preview_url }));
  if (data.payment_required || data.waiting_for_payment) {
    lines.push(data.subscription_url ? t("plan_line", { url: data.subscription_url }) : t("plan_line_nourl"));
  }
  return lines;
}
