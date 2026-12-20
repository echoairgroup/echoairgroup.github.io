import { writeFile } from "node:fs/promises";

const repository = "echoairgroup/Echo-Air-Group";
const apiBase = `https://api.github.com/repos/${repository}/releases`;
const releasePrefix = `https://github.com/${repository}/releases/download/`;
const allowedFile = /\.(?:zip|7z|rar|ptp|tar|tgz|gz|livery|acf|dds|png|jpe?g)$/i;

async function getReleases() {
  const all = [];
  for (let page = 1; page <= 20; page += 1) {
    const headers = {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Echo-Air-Group-Livery-Catalogue"
    };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const response = await fetch(`${apiBase}?per_page=100&page=${page}`, { headers });
    if (!response.ok) throw new Error(`GitHub Releases returned HTTP ${response.status}`);
    const batch = await response.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

function classify(release) {
  const value = `${release.tag_name || ""} ${release.name || ""}`.toUpperCase();
  if (/737[\\s._-]*MAX[\\s._-]*8|737MAX8/.test(value)) {
    return { key: "ifly|737max8", name: "Boeing 737 MAX 8", manufacturer: "Boeing", addon_name: "iFly" };
  }
  if (/737[\\s._-]*800/.test(value)) {
    return { key: "pmdg|737800", name: "Boeing 737-800", manufacturer: "Boeing", addon_name: "PMDG" };
  }
  if (/A350[\\s._-]*900/.test(value)) {
    return { key: "inibuilds|a350900", name: "Airbus A350-900", manufacturer: "Airbus", addon_name: "iniBuilds" };
  }
  if (/A320NEO|A32NX/.test(value)) {
    return { key: "flybywire|a320neo", name: "Airbus A320neo", manufacturer: "Airbus", addon_name: "FlyByWire" };
  }
  if (/A320/.test(value)) {
    return { key: "fenix|a320", name: "Airbus A320", manufacturer: "Airbus", addon_name: "Fenix" };
  }
  const name = String(release.name || release.tag_name || "Aircraft livery").trim();
  return { key: `other|${name.toLowerCase()}`, name, manufacturer: "", addon_name: "" };
}

function simulator(release) {
  const value = `${release.tag_name || ""} ${release.name || ""}`;
  if (/MSFS[\\s._-]*2024|Microsoft Flight Simulator[\\s._-]*2024/i.test(value)) return "msfs2024";
  if (/MSFS[\\s._-]*2020|Microsoft Flight Simulator[\\s._-]*2020/i.test(value)) return "msfs2020";
  if (/X[\\s._-]*Plane/i.test(value)) return "xplane";
  return "unspecified";
}

const releases = await getReleases();
const groups = new Map();
const files = [];

for (const release of releases) {
  if (!release || release.draft || release.prerelease) continue;
  const aircraft = classify(release);
  if (!groups.has(aircraft.key)) groups.set(aircraft.key, { ...aircraft, image_url: "", description: "" });

  for (const asset of release.assets || []) {
    const url = String(asset.browser_download_url || "");
    if (asset.state !== "uploaded" ||
        !allowedFile.test(String(asset.name || "")) ||
        !url.startsWith(releasePrefix) ||
        !Number.isSafeInteger(asset.size) || asset.size <= 0) continue;

    const displayName = String(release.name || asset.name).trim();
    const registration = displayName.match(/\\b9H-[A-Z]{3}\\b/i)?.[0]?.toUpperCase() || "";
    files.push({
      id: asset.id,
      aircraft_key: aircraft.key,
      display_name: displayName,
      registration,
      simulator: simulator(release),
      filename: asset.name,
      size_bytes: asset.size,
      download_url: url,
      release_tag: release.tag_name,
      published_at: release.published_at
    });
  }
}

const aircraft = Array.from(groups.values())
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((item, index) => ({ ...item, id: index + 1, sort_order: index + 1 }));
const ids = new Map(aircraft.map(item => [item.key, item.id]));
const liveries = files
  .sort((a, b) => String(b.published_at).localeCompare(String(a.published_at)) || a.id - b.id)
  .map(({ aircraft_key, ...file }) => ({ ...file, aircraft_id: ids.get(aircraft_key) }));

if (!liveries.length) throw new Error("No uploaded livery release assets found; refusing to overwrite the current catalogue.");

const manifest = {
  generated_at: new Date().toISOString(),
  source: `https://github.com/${repository}/releases`,
  aircraft: aircraft.map(({ key, ...item }) => item),
  liveries
};
await writeFile("liveries-manifest.json", JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log(`Wrote ${liveries.length} downloadable assets across ${aircraft.length} aircraft groups.`);
