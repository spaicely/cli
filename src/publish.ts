import type { Spaicely } from "./client.js";
import { t } from "./i18n.js";
import { say } from "./output.js";
import type { SiteNotices } from "./notices.js";

export interface Version {
  number: number;
  status: string;
  files: number;
  bytes: number;
  created_at: string;
  published_at?: string;
  created_by?: string;
  client?: string;
  based_on?: number;
  error?: string;
}

export interface Versions extends SiteNotices {
  live?: number;
  versions: Version[];
}

export async function versions(spaicely: Spaicely, siteId: number) {
  return (await spaicely.call<Versions>("sites.versions", { site_id: siteId })).data;
}

// Publishing runs on the server and takes up to half a minute; wait until
// sites.versions shows the version live, so a script knows it is done.
export async function publish(
  spaicely: Spaicely,
  siteId: number,
  target: { deployment?: number; rollback?: boolean },
  timeoutSeconds = 90,
): Promise<{ version: Version; live: boolean; notices: SiteNotices }> {
  const { data } = await spaicely.call<Version & SiteNotices>("sites.publish", { site_id: siteId, ...target });
  const notices: SiteNotices = {
    preview_url: data.preview_url,
    payment_required: data.payment_required,
    waiting_for_payment: data.waiting_for_payment,
    subscription_url: data.subscription_url,
  };
  // Without a plan the version waits for one; nothing to poll for.
  if (data.waiting_for_payment) return { version: data, live: false, notices };
  say(t("publishing", { number: data.number }));

  const deadline = Date.now() + timeoutSeconds * 1000;
  let version = data;
  while (version.status !== "live" && version.status !== "failed" && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const listed = await versions(spaicely, siteId);
    version = listed.versions.find((entry) => entry.number === data.number) ?? version;
  }
  return { version, live: version.status === "live", notices };
}
