# Step 00: Readiness check — my notes

## Tool versions

Checked on 2026-12-04 (macOS, Apple silicon).

| Tool | Version |
| --- | --- |
| Node.js | v24.23.0 (upgraded from v24.21.0 with `nvm install 24`, because the bootcamp needs 24.22.1 or later) |
| npm | 11.21.3 |
| git | 2.50.1 |
| Wrangler (`npx wrangler --version`) | 4.170.0 |

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Yes (forked, cloned, committed, tagged `step-00-done` and pushed in GitHub Desktop; the tag needed a second try) | Nothing needed |
| 2. The terminal | Yes | Nothing needed |
| 3. Reading TypeScript | Yes, on the second try (first try mixed up questions 1 and 3) | 13.1, 14.2, 14.4, 14.5, 14.7 |
| 4. HTTP, JSON and APIs | Yes (`curl` hit GitHub's 60/hour rate limit with a 403; an authenticated `gh api` call got the 200) | Nothing needed |
| 5. SQL basics | Yes | Nothing needed |
| 6. Keeping secrets safe | Yes | Nothing needed |
| 7. Working with Claude in a Claude project | Yes | Nothing needed |

## Reflection

- **What I learned:** I learned the usage of curl, and gh api response body and detailed information about repo, and with curl we got the error 403 but wiht gh api it wa successfull also only instruction stops the claude from pushing also learned about wrangler prouduction command and we should immediately rotate the key first if it is pushed and only deleting commit is not enough because repo is public
- **What was hard, and how I got past it:** it was hard to initially identify issues in code in check 3, also looking for wrangler command to set in production
- **What I'll learn next on my own:** I will learn more about wrangler and workers and MCP
