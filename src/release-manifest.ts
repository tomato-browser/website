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
        "sha256": "eaf1cc929a08f0998e1da6fe99f5e8727af9e2ef798850d2ca30b396ce87de3b"
      },
      "x86_64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.1.0-beta/Tomato-0.1.0-beta-x86_64.dmg",
        "size": "139 MB",
        "sha256": "9142e6871a55be2e6724fb9273db7510a7d5fe951ffc4951a539321ac904fb42"
      }
    }
  }
];
