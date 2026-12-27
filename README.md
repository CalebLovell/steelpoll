<div align="center">

<h1>
  <img src="public/icon.svg" alt="" width="72" /><br />
  SteelPoll
</h1>

_Create a poll in seconds, and count it more than one way._

**[steelpoll.com](https://www.steelpoll.com)**

[![Tests](https://github.com/CalebLovell/steelpoll/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/CalebLovell/steelpoll/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-0369a1.svg)](LICENSE)

<br />

<img src=".github/assets/screenshots/results.jpg" alt="Live results for the poll 'Where should we eat on Friday?', with a table and pie chart of the votes. Tacos wins under First Past the Post" />

</div>

<br />

I studied political science, and got hooked on a strange fact: the same people with the same opinions can elect
different winners, depending only on how you count their votes.

SteelPoll lets you see it happen. In the poll above, tacos win a plain vote, ramen wins once people can rank their
choices, and pizza wins when they score them.

## Three ways to count

|                                                                                     | How you vote                  | Who wins                                                                                                      |
| ----------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **[First Past the Post](https://en.wikipedia.org/wiki/First-past-the-post_voting)** | Pick one                      | Whoever has the most votes, even without a majority                                                           |
| **[Ranked Choice](https://en.wikipedia.org/wiki/Instant-runoff_voting)**            | Put the choices in order      | Last place is eliminated, and those votes move to each person's next choice, until someone has more than half |
| **[STAR](https://en.wikipedia.org/wiki/STAR_voting)**                               | Score each choice from 1 to 5 | The two best scores go to a runoff, won by the one more people preferred                                      |

Use one for your poll, or all three at once to compare them.

<table>
  <tr>
    <td><img src=".github/assets/screenshots/vote.jpg" alt="Voting on a poll: pick one choice, then drag the choices into order" /></td>
    <td><img src=".github/assets/screenshots/results-dark.jpg" alt="Ranked Choice results in dark mode, showing who was eliminated in each round" /></td>
  </tr>
  <tr>
    <td><img src=".github/assets/screenshots/create.jpg" alt="Creating a poll: a title, choices, voting systems, and whether it is private or protected" /></td>
    <td><img src=".github/assets/screenshots/polls.jpg" alt="Explore Polls: the most recent public polls" /></td>
  </tr>
</table>

## What it does

- **No account needed** to create a poll or vote on one.
- **Live results** that update as your friends vote.
- **Private polls** that only people with the link can find.
- **Protected polls** that take one vote from each account.
- **Works everywhere**: phones, dark mode, keyboards and screen readers.

## Privacy

No ads, no tracking cookies and no selling data. Without an account, a vote isn't tied to who you are. With one,
SteelPoll keeps your name, email, polls and votes, and you can delete the account and your polls at any time.
The [privacy policy](https://www.steelpoll.com/privacy) has the details.

## Built with

[Next.js](https://nextjs.org), [Firebase](https://firebase.google.com), [Tailwind CSS](https://tailwindcss.com) and
[D3](https://d3js.org), hosted on [Vercel](https://vercel.com). To try the code, `yarn` then `yarn dev:sample` runs it
with sample polls and no keys (it needs Java).

Found a bug? [Tell me about it](https://github.com/CalebLovell/steelpoll/issues/new/choose).

---

Made by [Caleb Lovell](https://www.caleblovell.com). [MIT licensed](LICENSE), so use it however you like.
