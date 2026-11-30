# Print (never run) the git/gh commands that ship this change. One subcommand per step of the rw-commit skill:
#   info "<msg>"                       message, branch, base
#   commit "<msg>"                     add + commit on the current branch
#   push                               push the current branch
#   suggest-branch "<msg>"             <type>/<short-slug>
#   branch <name> "<msg>"              switch -c + add + commit
#   pr <branch> "<title>" <body-file|-> [--draft]    push + gh pr create (body from a file, or stdin with -)
# The message is one line: <type>(<scope>): <verb> <subject> (Conventional Commits, imperative, no body).
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../../.."

die() { echo "FAIL: $*" >&2; exit 2; }
# Single quotes survive any text ($, backticks, double quotes); an inner ' becomes '\''.
quote() { printf "'%s'" "${1//\'/\'\\\'\'}"; }
# One line, <type>(<scope>): <subject>.
check_message() {
  [ -n "${1:-}" ] || die "$2"
  case "$1" in *$'\n'*) die "the message/title must be one line" ;; esac
  [[ "$1" =~ ^(feat|fix|chore|docs|refactor|test|ci|build|perf)\([a-z0-9-]+\):\ [a-z] ]] || die "message must read <type>(<scope>): <verb> <subject>, lowercase after the colon"
}

branch=$(git branch --show-current)
base=$(git symbolic-ref --short refs/remotes/origin/HEAD 2>/dev/null | cut -d/ -f2- || true)
base=${base:-main}

suggest_branch() {
  local type=${1%%(*} slug
  slug=$(printf %s "${1#*: }" | tr 'A-Z' 'a-z' | tr -cs 'a-z0-9' '-' | cut -c1-40)
  slug=${slug#-}; slug=${slug%-}
  echo "$type/${slug:-change}"
}

case "${1:-}" in
  info)
    check_message "${2:-}" 'usage: ship.sh info "<message>"'
    echo "message: $2"
    echo "branch:  ${branch:-detached}"
    echo "base:    $base"
    ;;
  commit)
    check_message "${2:-}" 'usage: ship.sh commit "<message>"'
    echo "git add -A && git commit -m $(quote "$2")"
    ;;
  suggest-branch)
    check_message "${2:-}" 'usage: ship.sh suggest-branch "<message>"'
    suggest_branch "$2"
    ;;
  branch)
    [ -n "${2:-}" ] || die 'usage: ship.sh branch <name> "<message>"'
    check_message "${3:-}" 'usage: ship.sh branch <name> "<message>"'
    git check-ref-format --branch "$2" >/dev/null 2>&1 || die "not a valid branch name: $2"
    ! git rev-parse -q --verify "refs/heads/$2" >/dev/null || die "branch $2 already exists"
    echo "git switch -c $(quote "$2") && git add -A && git commit -m $(quote "$3")"
    ;;
  pr)
    [ -n "${2:-}" ] || die 'usage: ship.sh pr <branch> "<title>" <body-file|-> [--draft]'
    check_message "${3:-}" 'usage: ship.sh pr <branch> "<title>" <body-file|-> [--draft]'
    [ -n "${4:-}" ] || die 'a PR body file (or - for stdin) is required'
    if [ "$4" = - ]; then body=$(cat); else body=$(cat "$4"); fi
    [ -n "$body" ] || die "the PR body is empty"
    ! printf '%s\n' "$body" | grep -qx RW_PR_BODY || die "the body must not contain a line RW_PR_BODY"
    draft=""
    [ "${5:-}" = --draft ] && draft=" --draft"
    printf '%s\n' "git push -u origin $(quote "$2") && gh pr create --base $(quote "$base") --head $(quote "$2") --title $(quote "$3")$draft --body \"\$(cat <<'RW_PR_BODY'" "$body" "RW_PR_BODY" ")\""
    ;;
  push)
    [ -n "$branch" ] || die "detached HEAD: switch to a branch first"
    echo "git push -u origin $(quote "$branch")"
    ;;
  *) die "usage: ship.sh <info|commit|push|suggest-branch|branch|pr> ..." ;;
esac
