export const getReactVersions = async () => {
  const res = await fetch("https://registry.npmjs.org/react", {
    headers: { Accept: "application/vnd.npm.install-v1+json" },
  });
  if (!res.ok) throw new Error("npm request failed");
  const data = await res.json();
  const latest: string = data["dist-tags"].latest;

  const byMajor = new Map<number, string>();
  Object.keys(data.versions)
    .filter((v) => /^\d+\.\d+\.\d+$/.test(v))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .forEach((v) => byMajor.set(parseInt(v), v));

  const older = [...byMajor]
    .filter(([major]) => major >= 18 && major < parseInt(latest))
    .map(([, v]) => v)
    .reverse();

  return [latest, ...older];
};

export const getNodeVersions = async () => {
  const res = await fetch("https://nodejs.org/dist/index.json");
  if (!res.ok) throw new Error("node request failed");
  const releases: { version: string; lts: string | false }[] = await res.json();

  const majors = releases
    .filter((r) => r.lts)
    .map((r) => r.version.slice(1).split(".")[0])
    .filter((major) => Number(major) >= 22);

  return [...new Set(majors)];
};
