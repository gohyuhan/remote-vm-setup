# remote-vm-setup

Sets up a macOS or Linux machine with the same tools, versions, and configs as the source Mac.

## What it installs

Each tool installs at the version in `config/versions.lock`.

| Tool | How |
| --- | --- |
| Neovim, Go, Node.js | Official release tarball in `~/.local/opt` |
| Rust | rustup, with the locked toolchain |
| ripgrep, fd, tree-sitter CLI | `cargo install --locked` |
| uv | Official installer, at the locked version |
| Python, pre-commit | `uv python install`, `uv tool install` |
| rtk, gitti, koshi | Release binary in `~/.local/bin` (on arm64 Linux, rtk builds from its release tag) |
| pi | `npm install -g`, at the locked version (the pi.dev installer cannot pin a version) |
| Tailscale | Linux: official installer, at the locked version (on Arch, Arch's version; skipped without systemd). macOS: `setup.sh` prints the app download link at the end |
| Neovim plugins | lazy.nvim, at the commits in `config/nvim/lazy-lock.json` |
| pi packages | `pi update --extensions`, at the latest versions |
| Treesitter parsers, Mason packages | The locked list and versions |

The configs for Neovim, gitti, koshi, and pi (`settings.json`, `AGENTS.md`, skills,
extensions) go in place exactly as on the source Mac.
Sessions, logs, caches, and credentials are not part of the repo.

Java, .NET, and PHP are not installed. Mason tools that need one of them do not run until you add it.

The first install uses the locked versions. gitti and koshi keep auto-update on.
`setup.sh` does not touch a tool that is already installed, so it never downgrades a tool.

## Supported platforms

CI runs `setup.sh` on these systems:

- macOS 26 on Apple silicon. Intel Macs are not supported.
- On x86_64 and arm64:
  - Ubuntu 24.04, 26.04
  - Debian 13
  - Fedora 44, 45
  - Arch Linux (Arch Linux ARM on arm64)
- On x86_64 only:
  - Ubuntu 22.04
  - Debian 12

On x86_64, Linux needs glibc 2.34 or later. On arm64, Linux needs glibc 2.39 or later.

## Set up a machine

1. Run this on the target machine. It needs only curl and tar.

   ```sh
   curl -fsSL https://github.com/gohyuhan/remote-vm-setup/archive/refs/heads/main.tar.gz | tar xz && ./remote-vm-setup-main/setup.sh
   ```

   - On macOS, run it as your normal user.
   - On Linux, run it as root, or as a user that can use sudo.
2. Open a new shell.
3. Do the Tailscale step that `setup.sh` prints last: on Linux, run `sudo tailscale up`; on macOS,
   install the Tailscale app from the printed link.

`setup.sh` runs `verify.sh` as its last step. You can run `setup.sh` again safely. If a config
file on the machine is different, `setup.sh` keeps it as `<file>.bak.<timestamp>`.

To check a machine at any time, run `./verify.sh`.

## Update the snapshot

1. On the source Mac, run `./collect.sh`. It replaces `config/` and writes
   `config/versions.lock`.
2. Review the diff, then commit it.

## Files

| File | Purpose |
| --- | --- |
| `setup.sh` | Installs the tools and places the configs |
| `verify.sh` | Checks every version and config against the repo |
| `collect.sh` | Copies the configs and versions from the source Mac into `config/` |
| `config/` | The configs and `versions.lock` |
| `.github/workflows/setup.yml` | Runs `setup.sh` on clean machines in CI |

## License

MIT. See [LICENSE](LICENSE).
