#!/usr/bin/env bash
# Rebuilds the story's JavaScript and CSS into public/a-trillion-ways-to-die/.
# Run from the repo root after editing story.jsx or story.css:  bash experiments/a-trillion-ways-to-die/build.sh
set -euo pipefail
here=experiments/a-trillion-ways-to-die
out=public/a-trillion-ways-to-die
npx --yes esbuild@0.25 "$here/story.jsx" --loader:.jsx=jsx --jsx-factory=React.createElement --jsx-fragment=React.Fragment \
  --target=es2019 --minify --outfile="$out/story.js"
{ echo '@tailwind components; @tailwind utilities;'; cat "$here/story.css"; } > /tmp/story-input.css
npx --yes tailwindcss@3 -c "$here/tailwind.config.cjs" -i /tmp/story-input.css -o "$out/story.css" --minify
