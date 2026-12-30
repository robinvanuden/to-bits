# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Up to 0.8.0, a version also covers the patches before it: 0.7.4 describes everything since 0.6.6.

## [Unreleased]

### Added

- A roadmap with plans for the next versions

### Changed

- The docs moved to the root directory
- The changelog follows Keep a Changelog
- Node 26 (LTS) instead of 22, locally and in Docker
- The Docker image is much smaller and no longer runs as root

### Security

- Updated packages with known security issues, including `sharp` to 0.35

## [0.8.0] - 2026-12-30

The restructuring update.

### Added

- A small test map, and `WORLD` to choose a map
- Type checks and tests

### Changed

- Players carry one item at a time instead of three, so selecting items has no effect for now
- All items are equally likely to spawn
- The browser draws the pixel font, instead of loading every text as an image from the server
- Every item is defined in one place
- The code is split into client, server and shared
- Vite replaces Parcel
- Docker uses Node 22

### Removed

- The messages on screen (join, leave and death)

### Fixed

- The server crashed when a ninth player joined
- Refreshing the game gave an error every other time
- Items spawned on every tick in Docker
- Visitors arriving at the same moment got the same id
- Blurry and misplaced pixels

## [0.7.4] - 2025-05-25

The HUD update.

### Added

- The name and items of the player on screen
- A pixel font for the HUD
- Messages on screen when a player joins, leaves or dies
- Selecting items with 1, 2 and 3
- Teleporting to another spot on the map with E
- Separate events for joining and leaving players, player movement and projectiles

### Changed

- New damage values for the arrow, boomerang and fireball
- New players get a color that nobody else has
- Updates about players only contain what can change, not all the player data

### Removed

- The name tag above players

## [0.6.6] - 2024-07-22

The item update.

### Added

- Bow, which shoots arrows
- Fireball
- Bomb, which explodes after it's dropped
- Boomerang, which rotates and comes back
- Sword
- Punching other players
- Health, so a hit no longer kills instantly
- A limited number of uses for every item
- Projectile class for entities other than players

## [0.5.6] - 2024-03-30

The unpredicted map update.

### Added

- Entity class as a base for all tiles
- Projectiles

### Changed

- Tiles are 16x16, with the jumping and velocity adjusted to it
- Updated the gravity logic
- Moved the projectile loop to a separate file
- Merged all duplicate logic in the entity class

### Removed

- Aiming with the mouse, items are only used with the space bar

### Fixed

- Players couldn't drop down semi-solid tiles
- Players fell through semi-solid tiles

## [0.4.6] - 2024-03-17

The map update.

### Added

- Maps made with Tiled
- Layers to render the map
- Stone textures, connected textures and bridges
- Repository for the map data with better control of the tiles

### Changed

- Moved the items on the map to their own repository

### Fixed

- Refreshing lost the cookie, which gave a permanent conflict error or duplicate characters
- The character moonwalked when pushing two directions at once

## [0.3.7] - 2024-02-26

The character update.

### Added

- More helmets: T-shape, eye holes and eye line
- A walking animation for the character

### Changed

- The favicon shows the character of the player instead of the default knight
- Characters are built from layers, with a tint for the color of the feather
- Your own character is always drawn on top of the others

### Fixed

- Characters blinked on first load and when changing direction
- Two people couldn't join from the same IP, players are now recognized by a cookie
- Disconnected players stayed visible for some players

## [0.2.4] - 2023-12-08

From before this changelog existed, so this is not complete.

### Changed

- Players, objects and logic, like collisions and deaths, are in separate files
- Fewer loops in the game logic
- The browser recognizes players by an id

### Fixed

- The angles of the boomerang
- Players that died and disconnected respawned before they were back

[Unreleased]: https://github.com/robinvanuden/to-bits/compare/147b78a...main
[0.8.0]: https://github.com/robinvanuden/to-bits/compare/de7b95e...147b78a
[0.7.4]: https://github.com/robinvanuden/to-bits/compare/b2b94cd...de7b95e
[0.6.6]: https://github.com/robinvanuden/to-bits/compare/03f7963...b2b94cd
[0.5.6]: https://github.com/robinvanuden/to-bits/compare/b4d846c...03f7963
[0.4.6]: https://github.com/robinvanuden/to-bits/compare/6d8f983...b4d846c
[0.3.7]: https://github.com/robinvanuden/to-bits/compare/93f463a...6d8f983
[0.2.4]: https://github.com/robinvanuden/to-bits/commits/93f463a
