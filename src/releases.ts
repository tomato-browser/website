import { RELEASES, type Architecture, type Release, type ReleaseBuild } from "./release-manifest.js";

export const ARCH_LABELS: Record<Architecture, string> = { arm64: "Apple silicon", x86_64: "Intel" };

export interface Pick {
  readonly release: Release;
  readonly build: ReleaseBuild;
}

/// The newest release may lack a build for a while, so older ones can still serve a Mac kind.
export function newest(arch: Architecture, releases: readonly Release[] = RELEASES): Pick | null {
  for (const release of releases) {
    const build = release.builds[arch];
    if (build) return { release, build };
  }
  return null;
}

/// How a version reads everywhere on the site.
export const versionLabel = (version: string): string => `${version} (beta)`;
