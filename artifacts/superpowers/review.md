# Superpowers Review - Diagnostic Launchpad

## Blockers
- **Security (Environment Variable Injection)**: In `backend/services/executor.js`, user-submitted parameters are directly mapped onto a clone of `process.env`. An attacker can submit an arbitrary parameter key like `PATH`, `LD_PRELOAD`, `BASH_ENV`, or `NODE_OPTIONS`, overwriting critical system environment variables in the spawned subprocess. This is a severe sandbox escape leading to Server Remote Code Execution (RCE). 
  - *Fix Needed*: Only accept parameter keys that explicitly match the parsed `@param` list in the script's metadata header. Consider prefixing injected environment variables (e.g., `APP_PARAM_${k}`).

## Majors
- **Local Dev vs Prod Execution Mismatch**: To bypass Windows limitations during testing, `executor.js` was modified to execute the JavaScript stub using Node (`spawn('node', ['./company_script.js'])`). This hardcoded change will cause the application to fail upon deployment because it won't trigger the actual `./company_script.sh` via bash.
  - *Fix Needed*: Revert or add an environment toggle (e.g., `process.env.NODE_ENV === 'development'`) to dynamically select the executor's target executable and runner stub.

## Minors
- **Authentication Defensive Failing**: `backend/middleware/auth.js` does a direct equality check for `process.env.AUTH_USER`. It is better to fail closed explicitly: check if `process.env.AUTH_USER` exists before allowing the equality check, logging a fast warning to standard out if the server boots with missing secrets.
- **Missing Rate-Limiting**: The backend allows unbridled access to execute endpoints. While it is covered by Basic Auth, a valid user could intentionally or unintentionally (via a loop script) rapidly consume resources with 60s timeout spawns.

## Nits
- **Line Endings in Parser**: `backend/services/scriptParser.js` parses shell headers via `line.match`. When editing scripts on Windows machines, files may carry `\r\n` line endings. If unstripped, trailing carriage returns bleed into your `metadata.description` strings.

---

## Summary + Next Actions
The foundation of the Diagnostic Launchpad is solid. The user interface behaves smoothly with the expected aesthetic, input validation blocks malicious directory traversal/bad server names via Regex, and Basic Auth prevents unauthorized execution access.

However, the methodology of injecting variables as subprocess environments has a fatal security flaw if keys are unchecked, prioritizing the highest severity for remediation. Additionally, the execution framework needs to be un-hardcoded from its Windows simulation stub to be production-ready.

**Next Actions:**
1. Update `execute.js` and `executor.js` to cross-validate keys in `req.body.params` against `allowedScript.params`.
2. Convert user param inserts into prefixed envs or sanitized entries exclusively.
3. Parameterize the `SCRIPT_STUB` command into a `.env` variable or conditional structure.
4. Secure `auth.js` against undefined `.env` boot states.
