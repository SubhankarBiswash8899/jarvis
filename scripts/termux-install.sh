#!/data/data/com.termux/files/usr/bin/bash
#
# JARVIS - Phase 1: Termux toolchain installer
#
# Installs only packages that exist in the official Termux repository.
# Android SDK command-line tools are intentionally NOT installed here:
# they are glibc binaries and do not run reliably inside Termux without
# proot. APK builds are handled by GitHub Actions (see docs/PHASE-01-ENVIRONMENT.md).
#
# Usage:
#   bash scripts/termux-install.sh              # refresh indexes, install core packages
#   bash scripts/termux-install.sh --check      # report only, change nothing
#   bash scripts/termux-install.sh --no-update  # skip pkg update
#   bash scripts/termux-install.sh --with-gh    # also install GitHub CLI
#
set -euo pipefail

CORE_PACKAGES=(
  git
  nodejs
  python
  cmake
  ninja
  clang
  make
  jq
  zip
  unzip
  openssl
  curl
  wget
)

OPTIONAL_PACKAGES=(gh)

CHECK_ONLY=0
DO_UPDATE=1
WITH_GH=0

usage() {
  cat <<'EOF'
Usage:
  bash scripts/termux-install.sh              Refresh indexes and install core packages
  bash scripts/termux-install.sh --check      Report only, change nothing
  bash scripts/termux-install.sh --no-update  Skip pkg update
  bash scripts/termux-install.sh --with-gh    Also install GitHub CLI
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --check)
      CHECK_ONLY=1
      ;;
    --no-update)
      DO_UPDATE=0
      ;;
    --with-gh)
      WITH_GH=1
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
  shift
done

if [[ -z "${PREFIX:-}" || "$PREFIX" != *"/com.termux/files/usr" ]]; then
  echo "ERROR: This script must run inside Termux (PREFIX is not a Termux prefix)." >&2
  exit 1
fi

if ! command -v pkg >/dev/null 2>&1; then
  echo "ERROR: 'pkg' was not found. Is this a standard Termux installation?" >&2
  exit 1
fi

if [[ "$(uname -m)" != "aarch64" ]]; then
  echo "WARNING: Expected aarch64, found $(uname -m). JARVIS targets arm64-v8a devices." >&2
fi

installed_packages="$(pkg list-installed 2>/dev/null | awk -F/ '{print $1}')"

has_package() {
  grep -qx "$1" <<<"$installed_packages"
}

package_satisfied() {
  # Termux installs Node.js from either the nodejs or nodejs-lts package.
  case "$1" in
    nodejs)
      has_package nodejs || has_package nodejs-lts
      ;;
    *)
      has_package "$1"
      ;;
  esac
}

missing=()
for package in "${CORE_PACKAGES[@]}"; do
  package_satisfied "$package" || missing+=("$package")
done

echo "JARVIS Phase 1 - Termux package audit"
echo "-------------------------------------"
for package in "${CORE_PACKAGES[@]}"; do
  if package_satisfied "$package"; then
    printf '  installed  %s\n' "$package"
  else
    printf '  missing    %s\n' "$package"
  fi
done

if [[ ${#missing[@]} -eq 0 ]]; then
  echo
  echo "All core packages are already installed. Nothing to do."
else
  echo
  echo "Missing core packages: ${missing[*]}"
  if [[ "$CHECK_ONLY" -eq 1 ]]; then
    echo "Check mode: no packages were changed."
    exit 1
  fi

  if [[ "$DO_UPDATE" -eq 1 ]]; then
    echo
    echo "Refreshing Termux package indexes..."
    pkg update -y
  fi

  echo
  echo "Installing missing core packages..."
  pkg install -y "${missing[@]}"
fi

if [[ "$WITH_GH" -eq 1 ]]; then
  if has_package gh; then
    echo "GitHub CLI is already installed."
  elif [[ "$CHECK_ONLY" -eq 1 ]]; then
    echo "GitHub CLI is not installed (check mode: unchanged)."
  else
    pkg install -y gh
  fi
fi

if [[ "$CHECK_ONLY" -eq 1 ]]; then
  echo "Check mode: no verification run."
  exit 0
fi

echo
echo "Running environment verification..."
bash "$(dirname "$0")/verify-env.sh"
