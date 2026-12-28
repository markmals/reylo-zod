# Writes a fixture's two generated modules from its SQL: Reylo's own queries (queries.gen.ts) and
# reylo-zod's schemas (schemas.gen.ts), from this checkout's src/cli.ts.
#
#   sh fixtures/generate.sh fixtures/<name> [<directory inside the fixture>]
set -eu

fixture=$(cd "$1" && pwd)
out=$(cd "${2:-$1}" && pwd)
cli="$(cd "$(dirname "$0")/.." && pwd)/src/cli.ts"
db=$(mktemp)
trap 'rm -f "$db"' EXIT

# Each fixture's migrations make a fresh database, never a developer's.
for migration in "$fixture"/migrations/*.sql; do
    reylo run --url "sqlite:$db" --file "$migration" >/dev/null
done
cd "$fixture"
reylo generate:typescript queries --url "sqlite:$db" --out "$out/queries.gen.ts" >/dev/null
reylo generate queries --url "sqlite:$db" -- node "$cli" --out "$out/schemas.gen.ts" >/dev/null
