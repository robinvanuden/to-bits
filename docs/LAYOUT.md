# Game layout

```text
app
---/client            Runs in the browser, built by Vite
------main.html       The game
------nope.html       Shown when a visitor has an invalid cookie
------/css            Styling of both pages
------/public         Files that are served as they are, like images
------/src
---/server            Runs the game, the browser only sends input
------index.ts        Starts the server
------pages.ts        Serves the client, through Vite in development
------game.ts         Game loop
------/assets         Images for the characters, tiles and letters
------/controller     Routes for the page, tile sets and generated images
------/entities       Players, items and projectiles
------/map            Worlds and tile sets made with Tiled
------/repository     Players and entities that are in the game
------/socket         Events from and to the browser
------/types          File format of Tiled
------/world          Loads the maps
---/shared            Used by both the client and the server
------events.ts       Every socket event and its data
------items.ts        Every item: uses, damage and images
------/model          Data that is sent to the browser
```

The client and server never import from each other, only from `shared`.

Imports in the server go one way: `socket` uses `game`, and `game` uses `repository`, `world` and `entities`. ESLint
guards this. The game doesn't send anything itself, `tick` returns what happened and `socket` sends
it. `tick` doesn't
read the clock either: the current time is a parameter, so tests can pick any moment.

## Adding an item

1. Add it to `PowerType` in `shared/model/PowerUpModel.ts` and describe it in `shared/items.ts`.
2. Add its images to `client/public/img`, and a row to `items.png` for the item in the player's hand.

An item that launches something new also needs:

1. A name in `ProjectileType` in `shared/model/ProjectileModel.ts`.
2. A class in `server/entities/projectile`, listed in `server/entities/projectiles.ts`. It decides what happens when it
   touches a player, a tile or another projectile.
3. A frame in `client/src/projectiles.ts`.

TypeScript reports the steps in the code that are missing.
