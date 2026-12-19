# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Two-player, turn-based Pokemon battle game. `client/` (React 19 + Redux Toolkit + Vite) and `server/` (Express 5 + Socket.IO, ESM) are independent npm packages with no root package.json — run commands inside each directory. There are no tests.

## Commands

Server (`cd server`, listens on port 3000, hard-coded in `index.js`):
- `npm run dev` — `node --watch index.js`

Client (`cd client`):
- `npm run dev` — Vite dev server
- `npm run build` / `npm run preview`
- `npm run lint` — ESLint

The client reaches the server at `http://localhost:3000` via `client/src/constants.js`.

## Architecture

**Server is authoritative; all match state is in-memory** (`matchState`, `matchPendingState` in `server/battle.js`) and is lost on restart.

Flow:
1. Client `GET /play?id=<playerName>` → `createMatch` either pairs the player with the first entry in `matchPendingState` (assigns a random team, sets `turn` to the second player, moves it to `matchState`) or creates a new pending match. The player-supplied `id` is the player identity (no auth), and is used as a key in the match object: `match[playerId].team`, plus `match.players` (2-array) and `match.turn`.
2. Client then emits socket `join-room` with the `matchId` as room name; the server broadcasts `notification` with the match to the others in the room (this is how the first player learns an opponent joined).
3. In-battle actions are socket events `active` (choose/switch Pokemon) and `attack`; the client sends them through `userAction(user, {type, ...})` in `client/src/socket.js`, where `type` is the event name. Server handlers in `server/index.js` call `setActivePokemon` / `attackPokemon` in `battle.js`, which validate turn/state, mutate the match, call `switchTurn`, and the server broadcasts the full updated match to the room as `team-update-active`, `team-update-attack`, or `ENDED` (with `winner`).
4. Client `App.jsx` registers these socket listeners inside `joinMatch` and dispatches `setMatch` / `setActive` / `setAttack` into `client/src/store/battleSlice.js`, which derives `current` vs `opponent` views from the full match using `currentUser`/`actionBy`.

Notes:
- `battle.js` validation failures `throw`; socket handlers in `index.js` don't catch, so a bad action will throw inside the event handler.
- `whoIsOpponent` is duplicated: `server/utility/helper.js` and `client/src/store/battleSlice.js`.
- Pokemon data lives in `server/lib/pokemon/` (`pokemon-list.js` data, `selectRandomPokemon` in `index.js`). Teams are objects keyed by pokemon `id`, each with `hp`, `moves` (`name`, `power`) and an `active` flag; damage is just `move.power` subtracted from hp.
