import { describe, expect, it } from "vitest";
import { configureGitSignIn, gitSignInEnv } from "../../src/core/hostEnv";
import { withoutRunnerSession } from "./runnerSession";

// A crewmate's shell carries the app's own git sign-in. A run started there
// that kept it would have the forge sign-in tests
// (src/core/helper/signIns.forges.test.ts) read its credential resets beside
// the ones each test configures.
describe("a test run started from a shell of the app's", () => {
  it("keeps none of the git sign-in the app hands that shell", () => {
    // What the app names for a crewmate's shell: its shipped askpass, its
    // store's forge sign-ins and the hosts it answers.
    configureGitSignIn({
      askpass: "/Applications/Infinitary.app/Contents/Resources/git-askpass",
      signInDir: "/Users/person/Library/Application Support/Infinitary/forges",
      hosts: ["github.com", "gitlab.com", "bitbucket.org"],
    });
    try {
      const shell = gitSignInEnv();
      expect(shell).toHaveProperty("GIT_CONFIG_PARAMETERS");
      expect(withoutRunnerSession({ ...shell, PATH: "/usr/bin:/bin" })).toEqual({
        PATH: "/usr/bin:/bin",
      });
    } finally {
      configureGitSignIn(undefined);
    }
  });
});
