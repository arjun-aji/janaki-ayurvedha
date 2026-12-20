import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({
	// Always serve live MongoDB CMS updates without extra KV/R2 incremental cache.
	// See https://opennext.js.org/cloudflare/caching to enable caching later.
});
