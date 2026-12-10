/**
 * The variables a test run inherits from the session that started it, and
 * that a run in CI never has. A Claude crewmate's shell hands every command
 * it runs `CLAUDECODE`, `AI_AGENT` and its own `CLAUDE_*` (its messaging
 * socket and token, its session id, effort, pid and entrypoint); a person's
 * shell may carry `ANTHROPIC_*` for their own client. Through `hostEnv()`
 * they would reach the e2e app and every boxed Claude client, ahead of the
 * SDK's own entrypoint and version (FI3-741). Every crewmate's shell also
 * carries its commit name in `GIT_AUTHOR_*` and `GIT_COMMITTER_*`
 * (`src/core/workspace/commitName.ts`), which git ranks above the names a
 * test's own commits pass or save, and the app's own git sign-in
 * (`gitSignInEnv` in `src/core/hostEnv.ts`): its askpass, the folder of the
 * person's real forge sign-ins, and the `-c` settings that empty the
 * credential helpers of the hosts the app answers. `hostEnv()` keeps an
 * inherited `GIT_CONFIG_PARAMETERS` beside the one a test configures, so a
 * test reading its own git sign-in would read the runner's too. A test that
 * wants one names it in the environment it builds.
 */
const COMMIT_NAME_VARIABLES = new Set([
  "GIT_AUTHOR_NAME",
  "GIT_AUTHOR_EMAIL",
  "GIT_COMMITTER_NAME",
  "GIT_COMMITTER_EMAIL",
]);
const GIT_SIGN_IN_VARIABLES = new Set([
  "GIT_ASKPASS",
  "GIT_CONFIG_PARAMETERS",
  "GIT_TERMINAL_PROMPT",
  "INFINITARY_GIT_SIGNIN_DIR",
]);

function fromRunnerSession(name: string): boolean {
  return (
    name === "AI_AGENT" ||
    name.startsWith("CLAUDE") ||
    name.startsWith("ANTHROPIC_") ||
    COMMIT_NAME_VARIABLES.has(name) ||
    GIT_SIGN_IN_VARIABLES.has(name)
  );
}

export function withoutRunnerSession(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(env).filter(([name]) => !fromRunnerSession(name)));
}

/**
 * Drop the runner's session variables from this process. Each runner's
 * global setup calls it before any worker starts, so every worker, app and
 * client the run starts begins without them.
 */
export function leaveRunnerSession(env: NodeJS.ProcessEnv = process.env): void {
  for (const name of Object.keys(env)) {
    if (fromRunnerSession(name)) delete env[name];
  }
}
