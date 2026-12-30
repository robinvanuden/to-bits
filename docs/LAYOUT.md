# Game layout

```text
app
---/client            Runs in the browser, built by Vite
------main.html       The game
------nope.html       Shown when a visitor can't join
------/public         Files that are served as they are, like images
------/src
---/server            Runs the game, the browser only sends input
------index.ts        Starts the server
------pages.ts        Serves the client, through Vite in development
------game.ts         Game loop
------/assets         Images for the characters and tiles
------/controller     Routes for generated images
------/entities       Players, items and projectiles
------/map            Worlds and tile sets made with Tiled
------/repository     Players and entities that are in the game
------/socket         Events from and to the browser
------/types          File format of Tiled
------/world          Loads the maps
---/shared            Used by both the client and the server
------events.ts       Every socket event and its data
------/model          Data that is sent to the browser
```

The client and server never import from each other, only from `shared`.
