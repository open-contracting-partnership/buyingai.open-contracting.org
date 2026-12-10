#!/bin/sh
# Build the site and its search index into _site/. Set JEKYLL_ENV=production to include Google Analytics.
set -eu
bundle exec jekyll build
pnpm exec tailwindcss --input assets/css/main.css --output _site/assets/css/main.css --minify
pnpm exec pagefind --site _site
