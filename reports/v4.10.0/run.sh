set -eu
d=reports/v4.10.0
file=$(mktemp --suffix=.cjs)
testfile="$d/$1.js"
[ -f "$testfile" ] || testfile="reports/v4.9.2/$1.js"
cat "$d/base" > "$file"
sed "s@reports/v4.9.3/screens@reports/v4.10.0/screens@g" "$testfile" >> "$file"
tail -2 reports/v4.9.2/rotation.cjs >>"$file"
node "$file" "${2:-chromium}" "${3:-DE}"
