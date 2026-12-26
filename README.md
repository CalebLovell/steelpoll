# SteelPoll

SteelPoll is a web app for making privacy-focused polls that you can share and vote on live with friends.

You can try it out for yourself at [https://www.steelpoll.com/](https://www.steelpoll.com/), no account or purchase required!

## About

This is a passion project created and maintained by me, [Caleb Lovell](https://www.caleblovell.dev/).

Once upon a time, I studied political science and became fascinated by the way different voting systems prioritize different values, and can lead to vastly different outcomes.

This site uses [First Past The Post](https://en.wikipedia.org/wiki/First-past-the-post_voting), [Ranked Choice](https://en.wikipedia.org/wiki/Instant-runoff_voting) and [STAR](https://en.wikipedia.org/wiki/STAR_voting) voting systems.

The site is also focused on privacy first. I use zero 3rd party cookies, collect no personal data and run no ads. And I never will!

## Local Installation

To install and test this repo out locally:

1. Clone the repo locally
2. Run `yarn install` to install the project's dependencies
3. Run `yarn dev` to start the site in the dev mode of Next.js
4. Run `yarn test` to run the tests

## Database

The Firestore security rules and indexes are in `firestore.rules` and `firestore.indexes.json`. Changing these files doesn't change the live database: copy the changes to the Firebase console, or run `npx firebase-tools deploy --only firestore`.

## Tests

`yarn test` runs the unit tests. `yarn test:db` runs the security rules and account deletion against a local Firestore emulator, which needs Java. Neither touches the live database.

## License

[MIT](https://choosealicense.com/licenses/mit/)

This site exists as a fun project to help people create and learn about alternative voting systems. You are welcome to reference or use it however you wish.
