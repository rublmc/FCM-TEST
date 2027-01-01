set -eu
d=reports/v4.7.1/bilder
file=$(mktemp --suffix=.cjs)
cat "$d/base" "$d/$1.js" > "$file"
echo 'assert.deepEqual(errors,[])}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});' >> "$file"
node "$file" "${2:-chromium}"
