# Order Up

A task board for a student club, shown as a restaurant kitchen. Each task is an **order**, each member is a **chef**, and the stages are **To Do**, **In Progress** and **Served**.

![The board on a laptop, under the 3D kitchen](docs/laptop.jpg)

<img src="docs/phone.jpg" alt="The board on a phone" width="260"> <img src="docs/chat.jpg" alt="Orders found in a pasted group chat" width="260">

## The problem

Before a club event, tasks get buried in the group chat, so people lose track of who is doing what and by when. Order Up puts every task on one board with a chef and a deadline.

## The problem the API solves

Outdoor events often get planned without checking the weather. For an outdoor order, Order Up asks [Open-Meteo](https://open-meteo.com) about the deadline day and warns when rain is 60% or more likely, or it will be 36°C or hotter. It needs no key. There is a loading line, a **Try again** button if it fails, and the board works without it.

## Features

- Move orders by dragging (touch, mouse, keyboard) or with **Start** and **Serve**
- Add, edit, delete and undo, with checks on empty or wrong fields
- Summary of total, pending and served orders, and each chef's count
- Overdue orders are marked
- Search, and filter by chef or priority
- **Paste chat:** turns a group chat into draft orders that you check and approve. It is a set of text rules in `src/store/readChat.ts`, not AI, and the text never leaves your device
- Saved in the browser with `localStorage`. There is no backend
- A 3D kitchen that follows the board, with High, Balanced and Low quality, and a still picture if 3D cannot run

## Run it

You need Node 22.12 or newer.

```bash
npm ci
npm run dev
```

`npm test` runs the tests and `npm run build` makes the site in `dist`.

The first visit shows example orders. **Clear them** removes them.

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/store` | The orders, every change to them, saving and the chat reader |
| `src/components` | The board, the forms and the summary |
| `src/scene` | The 3D kitchen, made from shapes in code |
| `src/weather` | Open-Meteo and the warning rules |

Built with Vite, React, TypeScript, Tailwind, Zustand, dnd kit and react-three-fiber.

## Limits

- Orders live in one browser. Two people do not share a board.
- The chat reader works on English lines and only guesses.

AI help is described in [AI_USE.md](AI_USE.md).
