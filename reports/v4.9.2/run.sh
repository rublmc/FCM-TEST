set -eu
d=reports/v4.9.2
file=$(mktemp --suffix=.cjs)
cat "$d/base" "$d/$1.js" > "$file"
tail -2 "$d/rotation.cjs" >>"$file"
node "$file" "${2:-chromium}" "${3:-DE}"
