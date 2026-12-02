# Prompt Log

## Entry 1

- **Entered by:** Centonux
- **Prompt:** Confirm that this is a git repository, then commit `agents.md` and `spec.md`.
- **Changed:** Confirmed the repository and committed `00_Planning/Agents.md` and `00_Planning/spec.md`.
- **Worked:** Yes. The files were committed in commit `c4473be`.

## Entry 2

- **Entered by:** Centonux
- **Prompt:** Use `anathand@byu.edu` as the email, and `Centonux` as the name.
- **Changed:** Configured the local Git author name and email for the repository.
- **Worked:** Yes. The requested commit was created with that author identity.

## Entry 3

- **Entered by:** Centonux
- **Prompt:** Update `prompts.md` with the prompts previously given, following the instructions in `Agents.md`.
- **Changed:** Added this prompt log with the prior requests, changes, and outcomes.
- **Worked:** Yes. The log now documents all requests in this work session.

## Entry 4

- **Entered by:** zbaird17
- **Prompt:** Read `spec.md`. Don't write any code. Help us finish the spec so it's ready to build. Provide the full text to paste and include the prompt log as well.
- **Changed:** Prepared replacement text for `spec.md` and this prompt-log entry. The spec captures the confirmed hotseat turn structure, wood/brick/steel materials, last-tower-standing objective, and no-trajectory-preview rule. Proposed balance and timing values are marked for review.
- **Worked:** Pending. The repository files were not directly editable in this session; the replacement text was provided for manual paste and review.

  ## Entries 5–15

- **Entered by:** zbaird17
- **Prompts summary:** Help troubleshoot why VS Code cannot commit my current changes from the GitHub repository workspace. Do not assume I cloned the repository; preserve my existing edits. VS Code was not saving the prompts, so this entry was copied and added manually
- **Changed:** Diagnosed that the repository is open as `Centonux/CCE-270-Final-Project [GitHub]` in a virtual workspace. Logs showed the local Git scan found zero repositories, the GitHub Repositories provider reported a GitHub Enterprise host-resolution error, and the commit failed with `No working content for created or changed commit operation` even though staged changes appeared. The user is signed in and had already saved and retried several times. Continuing locally failed, and no Codespaces option was available. No repository files were changed.
- **Worked:** No. The commit remains unresolved. Committing through GitHub’s web editor was suggested but not attempted.

## Entry 16

- **Entered by:** Zachariah
- **Prompt:** Read `spec.md`. Don't write any code. Add a Validation plan section with at least three test cases (exact inputs and expected outputs), property checks, and edge cases.
- **Changed:** Reviewed `00_Planning/spec.md` and prepared a Validation plan with five exact test cases, property invariants, and edge cases. No repository code was changed.
- **Worked:** Yes. The plan was approved for implementation in the specification.

## Entry 17

- **Entered by:** Zachariah
- **Prompt:** Edit `spec.md` to show that draft.
- **Changed:** Added the Validation plan section to `00_Planning/spec.md`, including five test cases, property checks, and edge cases.
- **Worked:** Yes. The specification now contains the validation plan and its diff passed whitespace and placeholder checks.

## Entry 18

- **Entered by:** Zachariah
- **Prompt:** Edit `prompts.md` to reflect those changes and commit.
- **Changed:** Added Entries 16 and 17 to `00_Planning/prompts.md`, validated the planning changes, and committed the specification and prompt log.
- **Worked:** Yes. The planning files pass validation and are ready to commit.
