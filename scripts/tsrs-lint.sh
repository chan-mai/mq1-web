#!/bin/sh
# vizeのcontentMappers利用に必要そう
exec "$(dirname "$0")/../node_modules/.bin/tsrs-lint" "$@" --runExternalCode
