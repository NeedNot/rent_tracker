#!/usr/bin/env bash
# Run the repo's quality gates, mirroring .github/workflows/ci.yml.
#
# Usage: verify.sh [ts|kotlin|generated|all]   (default: ts)
#   ts         Biome lint, typecheck, architecture lint, Vitest
#   kotlin     ktlint, detekt, shared JVM tests (architecture + Room), Android unit tests, Android debug build
#   generated  Convex _generated and Kotlin models are up to date
#   all        everything above
# The iOS compile needs macOS and only runs in CI; keep commonMain free of platform imports.

set -euo pipefail

repo_root="$(git rev-parse --show-toplevel)"
cd "$repo_root"

models_dir="shared/src/commonMain/kotlin/net/neednot/renttracker/model"

step() { printf '\n==> %s\n' "$1"; }

run_ts() {
  step "Biome lint";            npm run lint
  step "Typecheck";             npm run typecheck
  step "Architecture lint";     npm run lint:architecture
  step "Tests (Vitest)";        npm test
}

run_kotlin() {
  step "ktlint and detekt";     ./gradlew ktlintCheck detekt --console=plain
  step "Shared JVM tests";      ./gradlew :shared:jvmTest --console=plain
  step "Shared Android host tests"; ./gradlew :shared:testAndroidHostTest --console=plain
  step "Android unit tests";    ./gradlew :androidApp:testDebugUnitTest --console=plain
  step "Android debug build";   ./gradlew :androidApp:assembleDebug --console=plain
}

run_generated() {
  step "Convex generated code up to date"
  CONVEX_AGENT_MODE=anonymous npx convex dev --once
  git diff --exit-code -- convex/_generated || { echo "convex/_generated is stale: commit the regenerated files"; exit 1; }

  step "Kotlin models up to date"
  npm run codegen
  git diff --exit-code -- "$models_dir" || { echo "Kotlin models are stale: commit the regenerated files"; exit 1; }
}

case "${1:-ts}" in
  ts)        run_ts ;;
  kotlin)    run_kotlin ;;
  generated) run_generated ;;
  all)       run_ts; run_kotlin; run_generated ;;
  *)         echo "Unknown mode '$1'. Use ts, kotlin, generated or all." >&2; exit 2 ;;
esac

step "All requested checks passed"
