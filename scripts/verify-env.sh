#!/data/data/com.termux/files/usr/bin/bash
#
# JARVIS - Phase 1 environment verification.
#
# Read-only. Writes a report to reports/environment-report.txt by default.
# Exit code: 0 if no requirement failed, 1 if any requirement failed.
#
# Usage:
#   bash scripts/verify-env.sh
#   bash scripts/verify-env.sh --report docs/verification.txt
#
set -uo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd -- "$SCRIPT_DIR/.." && pwd)"
REPORT_FILE="$ROOT_DIR/reports/environment-report.txt"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --report)
      if [[ $# -lt 2 ]]; then
        echo "ERROR: --report requires a path." >&2
        exit 2
      fi
      REPORT_FILE="$2"
      shift
      ;;
    -h|--help)
      cat <<'EOF'
Usage:
  bash scripts/verify-env.sh
  bash scripts/verify-env.sh --report docs/verification.txt

Read-only. Writes a report to reports/environment-report.txt by default.
Exit code: 0 if no requirement failed, 1 if any requirement failed.
EOF
      exit 0
      ;;
    *)
      echo "ERROR: Unknown option: $1" >&2
      exit 2
      ;;
  esac
  shift
done

mkdir -p "$(dirname "$REPORT_FILE")"
: >"$REPORT_FILE"

PASS_COUNT=0
WARN_COUNT=0
FAIL_COUNT=0

log() {
  printf '%s\n' "$*" | tee -a "$REPORT_FILE"
}

record() {
  local state="$1"
  local label="$2"
  local detail="${3:-}"
  local line

  if [[ -n "$detail" ]]; then
    line="[$state] $label - $detail"
  else
    line="[$state] $label"
  fi

  case "$state" in
    PASS) PASS_COUNT=$((PASS_COUNT + 1)) ;;
    WARN) WARN_COUNT=$((WARN_COUNT + 1)) ;;
    FAIL) FAIL_COUNT=$((FAIL_COUNT + 1)) ;;
  esac

  log "$line"
}

info() {
  log "[INFO] $*"
}

version_ge() {
  # version_ge ACTUAL REQUIRED
  local actual="$1"
  local required="$2"
  [[ "$(printf '%s\n%s\n' "$required" "$actual" | sort -V | head -n 1)" == "$required" ]]
}

first_line() {
  head -n 1
}

# ---------------------------------------------------------------- system info

ANDROID_RELEASE="$(getprop ro.build.version.release 2>/dev/null || true)"
ANDROID_SDK="$(getprop ro.build.version.sdk 2>/dev/null || true)"
DEVICE_MODEL="$(getprop ro.product.model 2>/dev/null || true)"
DEVICE_ABI="$(getprop ro.product.cpu.abi 2>/dev/null || true)"
CPU_ARCH="$(uname -m)"
CPU_CORES="$(nproc 2>/dev/null || echo unknown)"
MEM_TOTAL_KB="$(awk '/^MemTotal:/{print $2}' /proc/meminfo)"
MEM_TOTAL_GIB="$(awk -v kb="$MEM_TOTAL_KB" 'BEGIN{printf "%.1f", kb/1048576}')"
DISK_AVAIL_KB="$(df -Pk "$ROOT_DIR" 2>/dev/null | awk 'NR==2{print $4}')"
DISK_AVAIL_GIB="$(awk -v kb="${DISK_AVAIL_KB:-0}" 'BEGIN{printf "%.1f", kb/1048576}')"
GENERATED_AT="$(date -u '+%Y-%m-%d %H:%M:%S UTC')"

log "=============================================================="
log "JARVIS - Phase 1 Environment Verification"
log "=============================================================="
log "Generated:       $GENERATED_AT"
log "Repository:      $ROOT_DIR"
log "Device:          ${DEVICE_MODEL:-unknown}"
log "Android:         ${ANDROID_RELEASE:-unknown} (API ${ANDROID_SDK:-unknown})"
log "ABI:             ${DEVICE_ABI:-unknown}"
log "CPU:             $CPU_ARCH, $CPU_CORES cores"
log "RAM:             ${MEM_TOTAL_GIB} GiB total"
log "Free storage:    ${DISK_AVAIL_GIB} GiB"
log "Termux prefix:   ${PREFIX:-not set}"
log "--------------------------------------------------------------"

# ---------------------------------------------------------------- platform

if [[ -n "${PREFIX:-}" && "$PREFIX" == *"/com.termux/files/usr" ]]; then
  record PASS "Termux runtime" "$PREFIX"
else
  record FAIL "Termux runtime" "PREFIX is not a Termux prefix; install scripts will not work"
fi

if [[ "$CPU_ARCH" == "aarch64" ]]; then
  record PASS "CPU architecture" "aarch64"
else
  record FAIL "CPU architecture" "$CPU_ARCH (arm64-v8a is required)"
fi

if [[ "$DEVICE_ABI" == *"arm64-v8a"* ]]; then
  record PASS "Device ABI" "$DEVICE_ABI"
else
  record WARN "Device ABI" "${DEVICE_ABI:-unknown} (arm64-v8a is the primary target)"
fi

if [[ -n "$ANDROID_SDK" ]] && (( ANDROID_SDK >= 26 )); then
  record PASS "Android API level" "$ANDROID_SDK (minimum supported by JARVIS is 26)"
else
  record FAIL "Android API level" "${ANDROID_SDK:-unknown} (Android 8.0 / API 26 or newer required)"
fi

# ---------------------------------------------------------------- toolchain

if command -v git >/dev/null 2>&1; then
  record PASS "Git" "$(git --version 2>/dev/null | first_line)"
else
  record FAIL "Git" "not found"
fi

if command -v node >/dev/null 2>&1; then
  NODE_VERSION="$(node -p 'process.versions.node' 2>/dev/null || echo 0.0.0)"
  if version_ge "$NODE_VERSION" "22.13.0"; then
    record PASS "Node.js" "$NODE_VERSION (>= 22.13 required by React Native 0.89)"
  else
    record FAIL "Node.js" "$NODE_VERSION (>= 22.13 required by React Native 0.89)"
  fi
else
  record FAIL "Node.js" "not found"
fi

if command -v npm >/dev/null 2>&1; then
  NPM_VERSION="$(npm -v 2>/dev/null || echo 0.0.0)"
  if version_ge "$NPM_VERSION" "10.0.0"; then
    record PASS "npm" "$NPM_VERSION"
  else
    record WARN "npm" "$NPM_VERSION (>= 10 recommended)"
  fi
else
  record FAIL "npm" "not found"
fi

if command -v python >/dev/null 2>&1; then
  PYTHON_VERSION="$(python -c 'import platform; print(platform.python_version())' 2>/dev/null || echo 0.0.0)"
  if version_ge "$PYTHON_VERSION" "3.10.0"; then
    record PASS "Python" "$PYTHON_VERSION (>= 3.10 required)"
  else
    record FAIL "Python" "$PYTHON_VERSION (>= 3.10 required)"
  fi
else
  record FAIL "Python" "not found"
fi

if command -v cmake >/dev/null 2>&1; then
  CMAKE_VERSION="$(cmake --version 2>/dev/null | first_line | awk '{print $3}')"
  if version_ge "$CMAKE_VERSION" "3.14.0"; then
    record PASS "CMake" "$CMAKE_VERSION (>= 3.14 required by llama.cpp)"
  else
    record FAIL "CMake" "$CMAKE_VERSION (>= 3.14 required by llama.cpp)"
  fi
else
  record FAIL "CMake" "not found"
fi

if command -v ninja >/dev/null 2>&1; then
  record PASS "Ninja" "$(ninja --version 2>/dev/null | first_line)"
else
  record FAIL "Ninja" "not found"
fi

if command -v clang >/dev/null 2>&1; then
  record PASS "Clang" "$(clang --version 2>/dev/null | first_line)"
else
  record FAIL "Clang" "not found"
fi

if command -v make >/dev/null 2>&1; then
  record PASS "Make" "$(make --version 2>/dev/null | first_line)"
else
  record FAIL "Make" "not found"
fi

if command -v jq >/dev/null 2>&1; then
  record PASS "jq" "$(jq --version 2>/dev/null)"
else
  record FAIL "jq" "not found"
fi

if command -v zip >/dev/null 2>&1; then
  ZIP_VERSION="$(zip -v 2>/dev/null | sed -n 's/^This is //p' | first_line)"
  record PASS "zip" "${ZIP_VERSION:-installed}"
else
  record FAIL "zip" "not found"
fi

if command -v unzip >/dev/null 2>&1; then
  record PASS "unzip" "$(unzip -v 2>/dev/null | first_line)"
else
  record FAIL "unzip" "not found"
fi

if command -v curl >/dev/null 2>&1; then
  record PASS "curl" "$(curl --version 2>/dev/null | first_line)"
else
  record FAIL "curl" "not found"
fi

if command -v openssl >/dev/null 2>&1; then
  record PASS "OpenSSL" "$(openssl version 2>/dev/null)"
else
  record FAIL "OpenSSL" "not found"
fi

# JDK is only needed for Android Gradle builds. APK builds happen in CI with JDK 17.
if command -v java >/dev/null 2>&1; then
  JAVA_MAJOR="$(java -version 2>&1 | first_line | sed -n 's/.*"\([0-9][0-9]*\).*/\1/p')"
  if [[ -n "$JAVA_MAJOR" ]] && (( JAVA_MAJOR >= 17 )); then
    record PASS "Java runtime" "OpenJDK $JAVA_MAJOR (local builds are optional; CI uses JDK 17)"
  else
    record WARN "Java runtime" "${JAVA_MAJOR:-unknown} (JDK 17+ recommended; CI uses 17)"
  fi
else
  record WARN "Java runtime" "not found (local Android builds unsupported; CI handles APKs)"
fi

# ---------------------------------------------------------------- hardware

if (( MEM_TOTAL_KB >= 8388608 )); then
  record PASS "Memory" "${MEM_TOTAL_GIB} GiB (fits 1B-3B quantized models comfortably)"
elif (( MEM_TOTAL_KB >= 6291456 )); then
  record WARN "Memory" "${MEM_TOTAL_GIB} GiB (usable; close background apps before inference)"
else
  record FAIL "Memory" "${MEM_TOTAL_GIB} GiB (6 GiB minimum, 8 GiB+ recommended)"
fi

if (( DISK_AVAIL_KB >= 10485760 )); then
  record PASS "Free storage" "${DISK_AVAIL_GIB} GiB (>= 10 GiB recommended for tooling and models)"
elif (( DISK_AVAIL_KB >= 5242880 )); then
  record WARN "Free storage" "${DISK_AVAIL_GIB} GiB (tight for a 3B model plus app data)"
else
  record FAIL "Free storage" "${DISK_AVAIL_GIB} GiB (10 GiB+ recommended)"
fi

# ---------------------------------------------------------------- android build

if command -v adb >/dev/null 2>&1; then
  record PASS "ADB" "$(adb version 2>/dev/null | first_line)"
else
  record WARN "ADB" "not found; needed later to install test APKs from Termux"
fi

if [[ -n "${ANDROID_HOME:-}" && -d "${ANDROID_HOME}" ]] || command -v sdkmanager >/dev/null 2>&1; then
  info "Android SDK detected. Local Gradle builds may be possible; CI is still the supported path."
else
  info "Android SDK not installed. This is expected: APK builds run on GitHub Actions."
fi

if command -v aapt2 >/dev/null 2>&1 || command -v apksigner >/dev/null 2>&1; then
  info "Android build-tools binaries detected."
else
  info "aapt2/apksigner are not available in Termux; they are provided by the CI Android SDK."
fi

if grep -q '^termux-api/' <<<"$(pkg list-installed 2>/dev/null)" 2>/dev/null; then
  info "termux-api CLI package is installed. The companion Termux:API app is not required by JARVIS."
else
  info "termux-api CLI is not installed. It is not required by JARVIS."
fi

if [[ -e "$HOME/storage/shared" ]]; then
  record PASS "Shared storage access" "$HOME/storage/shared"
else
  record WARN "Shared storage access" "run 'termux-setup-storage' (needed later to import GGUF files)"
fi

info "Process UID: $(id -u). JARVIS never requires root and does not request it."

# ---------------------------------------------------------------- summary

log "--------------------------------------------------------------"
log "Result: $PASS_COUNT passed, $WARN_COUNT warnings, $FAIL_COUNT failed."
log "Report: $REPORT_FILE"
if (( FAIL_COUNT > 0 )); then
  log "Status: FAILED - resolve the items marked [FAIL] before Phase 2."
  exit 1
fi

log "Status: READY for Phase 2."
exit 0
