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
    "version": "0.7.0",
    "date": "2026-10-07",
    "builds": {
      "arm64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.7.0/Tomato-0.7.0-arm64.dmg",
        "size": "130 MB",
        "sha256": "6badf0889f7e04baa4f2fa6e0ff2ae46fd414f78dfe5526fce94ec51ef9af3aa"
      },
      "x86_64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.7.0/Tomato-0.7.0-x86_64.dmg",
        "size": "139 MB",
        "sha256": "e7a9dab558e7da2accede995364f71b922abe69fb6ba3f1525ab4be0428290bb"
      }
    }
  },
  {
    "version": "0.6.0",
    "date": "2026-10-05",
    "builds": {
      "arm64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.6.0/Tomato-0.6.0-arm64.dmg",
        "size": "129 MB",
        "sha256": "f1ec1c1ca0edaebea59f9ae51f6ff4c80936278720d8bc533e797cc1c0408b33"
      },
      "x86_64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.6.0/Tomato-0.6.0-x86_64.dmg",
        "size": "138 MB",
        "sha256": "f67a14045ca58103d16c8e8e862a30fd80a849c37bdeec8ba0ab08d3acfba4e1"
      }
    }
  },
  {
    "version": "0.5.0",
    "date": "2026-10-03",
    "builds": {
      "arm64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.5.0/Tomato-0.5.0-arm64.dmg",
        "size": "129 MB",
        "sha256": "202502e81fc168f322006c9cfb63377d3ab0df32003a9471097e5dfe96dbf3b5"
      },
      "x86_64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.5.0/Tomato-0.5.0-x86_64.dmg",
        "size": "138 MB",
        "sha256": "36ce80124c189981c486fdeb342864c15f0f7563fc57e13a888a359d16501f7a"
      }
    }
  },
  {
    "version": "0.4.0",
    "date": "2026-10-02",
    "builds": {
      "arm64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.4.0/Tomato-0.4.0-arm64.dmg",
        "size": "122 MB",
        "sha256": "c82dfa25fb8c3e486b17bba8eeff92383b4c0ce6ece563d37e6d67da7d744bdf"
      },
      "x86_64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.4.0/Tomato-0.4.0-x86_64.dmg",
        "size": "131 MB",
        "sha256": "2c10906e8836fd67dd9b17adf3c74917d0290073149569c87a3e10f8306e0688"
      }
    }
  },
  {
    "version": "0.3.0",
    "date": "2026-10-02",
    "builds": {
      "arm64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.3.0/Tomato-0.3.0-arm64.dmg",
        "size": "121 MB",
        "sha256": "f4bc89b75cdc2ea89b4ece0df4e6cffb57a40550ffe55bc5c9e32a3bd9302b36"
      },
      "x86_64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.3.0/Tomato-0.3.0-x86_64.dmg",
        "size": "129 MB",
        "sha256": "ba9a8649d3bf8c133f459a93c84ffceb4cc03f4f28836e2e27202030700d4bae"
      }
    }
  },
  {
    "version": "0.2.0",
    "date": "2026-10-01",
    "builds": {
      "arm64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.2.0/Tomato-0.2.0-arm64.dmg",
        "size": "112 MB",
        "sha256": "4a89b6d749c2e66dc09d078ed1823a0d62cd598bb1e2ad7f69564eee47572078"
      },
      "x86_64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.2.0/Tomato-0.2.0-x86_64.dmg",
        "size": "128 MB",
        "sha256": "1ae18bf4810b3eaef8e7e7ccd13b913bd95bb538ef7ac893c94d61e05173414b"
      }
    }
  },
  {
    "version": "0.1.0",
    "date": "2026-10-01",
    "builds": {
      "arm64": {
        "url": "https://pub-76209c5d7a8846d8a4cbc8be1fcb626e.r2.dev/tomato/0.1.0/Tomato-0.1.0-arm64.dmg",
        "size": "110 MB",
        "sha256": "f94df4f5271f4a92ef4d5ffc2fa380196272e470ec0227f22f3a9d25626129f9"
      }
    }
  }
];
