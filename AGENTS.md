# SteelPoll

A polling site where one poll can be counted with First Past the Post, Ranked Choice (instant runoff) and STAR voting.
Next.js (pages router), Firebase (Firestore and Auth), Tailwind CSS 4, hosted on Vercel at www.steelpoll.com.

## Commands

- `yarn dev:sample`: the site with sample polls on local Firebase emulators. Needs Java, but no keys. Prefer this
- `yarn dev`: the site on the **real** database, with keys in `.env.local`
- `yarn check`: format, lint and type check. Run after every change
- `yarn test`: unit tests. `yarn test:db`: database rules and account deletion. `yarn test:e2e`: browser tests
- `yarn screenshots`: retake the README's screenshots. `yarn icons`: redraw the icons and social image

## Rules

- Never write test data to the real database (`steelpoll-8d527`). Vercel previews use it too, so only look at them
- Merging to `main` deploys to production. Commit messages follow Conventional Commits, which decide the version number
- Pages load Firebase with `import()`, after they are on screen. A normal import adds about 180 KB to every page
- Keep unit tests few. Test forms, votes and accounts in `e2e/`, where they run against the emulators
- Every poll uses instant runoff for Ranked Choice, including old ones saved as `ranked-choice`
- Open polls can be voted on more than once on purpose. Protected polls take one vote per account
- The bot check on sign up must let people through when the check itself fails
- No cookie banner, no tracking cookies, and no personal details in Plausible or Sentry

## Traps

- `firestore.rules` and `firestore.indexes.json` are copies. The live ones are changed in the Firebase console
- Server pages use the Admin SDK, which skips the database rules, so return only what the visitor may see
- Vercel's functions can't `require()` ES modules, so a dependency update can break them. `jose` stays on version 5 for this.
  Before merging one, open a poll on the preview and check that `/api/account/delete` answers 405
- `src/utils/analytics.ts` event names must match the goals in Plausible's settings
