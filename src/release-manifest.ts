// The RELEASES list is written by scripts/upload-r2.sh. Do not edit it by hand:
// every rebuild changes the size and the checksum.
export type Architecture = "arm64" | "x86_64";

export interface ReleaseBuild {
  readonly url: string;
  readonly size: string;
  readonly sha256: string;
}

export interface Release {
  readonly version: string;
  /** ISO date, YYYY-MM-DD. */
  readonly date: string;
  /** A kind with no entry has no build for this release yet. */
  readonly builds: Partial<Record<Architecture, ReleaseBuild>>;
}

// Newest first.
export const RELEASES: readonly Release[] = [
  {
    "version": "0.1.0",
    "date": "2026-10-07",
    "builds": {
      "arm64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.1.0-beta/Tomato-0.1.0-beta-arm64.dmg",
        "size": "130 MB",
        "sha256": "6badf0889f7e04baa4f2fa6e0ff2ae46fd414f78dfe5526fce94ec51ef9af3aa"
      },
      "x86_64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.1.0-beta/Tomato-0.1.0-beta-x86_64.dmg",
        "size": "139 MB",
        "sha256": "e7a9dab558e7da2accede995364f71b922abe69fb6ba3f1525ab4be0428290bb"
      }
    }
  }
];
