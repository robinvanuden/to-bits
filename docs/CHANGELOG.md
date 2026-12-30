# To-Bits ChangeLog

## To be revisited

Planned earlier as "the environment update". Future development still needs to be decided.

### Ideas

- [ ] Dashing movement for player by double-pressing a direction
- [ ] Double jumps
- [ ] Knight feather helicopter
- [ ] Background textures for the map
- [ ] Cave map blocks
    - [ ] Stone
    - [ ] Mossy stone
    - [ ] Crystals
- [ ] Lighting sources
    - [ ] Torches
    - [ ] Crystals
    - [ ] Lava
- [ ] Player can stoop when holding down
- [ ] Added lobbies instead of a fixed world.

### Possible changes

- [ ] ~~Moved player-items to their own repository.~~
- [ ] Moved the world to the lobby

## 0.8

The restructuring update.

### Added

- [x] Teleporting to another spot on the map with E
- [x] Selecting items with 1, 2 and 3
- [x] A pixel font for the HUD
- [x] A small test map, and `WORLD` to choose a map
- [x] Type checks and tests

### Changed

- [x] New damage values for the arrow, boomerang and fireball
- [x] All items are equally likely to spawn
- [x] Movement updates are only sent for players that moved
- [x] Every item is defined in one place
- [x] The code is split into client, server and shared
- [x] Vite replaces Parcel
- [x] Docker uses Node 22

### Fixed

- [x] The server crashed when a ninth player joined
- [x] Refreshing the game gave an error every other time
- [x] Items spawned on every tick in Docker
- [x] Visitors arriving at the same moment got the same id
- [x] Blurry and misplaced pixels

### Removed

- [x] The death messages on screen

## 0.7

The HUD update!

### Added

- [x] Interface elements for the player.
    - [x] The players name
    - [x] Inventory items
- [ ] Backend event separation
    - [x] Events for joining or disconnecting players.
    - [ ] Events for projectiles
    - [ ] Events for player movement
- [x] Event messages on screen (join, death, etc)

### Changed

- [x] Player color picking now checks existing player colors
    - Before some players had the same color which could be confusing
- [x] Update only the movement of players but not all the player data.
- [ ] Update only tiles that are affected to change, not the entire map layer
- [ ] Events are more separated. Only push small updates
    - Players join/leave

### Removed

- [x] The player name-tag is now gone.

## 0.6

The Item update.

### Added

- [x] Projectile class for entities other than players.
- [x] Added melee logic to punch other players
- [x] Added damage attribute to players (no instant kills)
- [x] Add uses to items
- [x] More powers:
    - [x] Bow
        - [x] Item texture
      - [x] Player holding
        - [x] ItemProjectile texture for the arrow
            - [x] Logic to shoot an arrow
    - [x] Fireball
        - [x] Item texture
      - [x] Player holding
        - [x] ItemProjectile texture
            - [x] Logic to shoot a fireball
    - [x] Bomb
        - [x] Item texture
      - [x] Player holding
        - [x] ItemProjectile texture
            - [x] Logic to drop a bomb and it explodes
    - [x] Boomerang
        - [x] Item texture
      - [x] Player holding
        - [x] ItemProjectile texture
            - [x] Logic to throw a rotating boomerang and it comes back
    - [x] Sword
        - [x] Item texture
        - [x] Player holding
        - [x] ItemProjectile texture
          - [x] Logic to deal damage another player
    - ~~Hammer.~~
        - ~~Item texture.~~
        - ~~Player holding.~~
        - ~~ItemProjectile texture.~~
            - ~~Logic to deal more damage another player.~~
    - ~~Lightsaber.~~
        - ~~Item texture.~~
        - ~~Player holding.~~
        - ~~ItemProjectile texture.~~
            - ~~Logic to damage a player.~~
    - ~~Magic Wand.~~
        - ~~Item texture.~~
        - ~~Player holding.~~
        - ~~ItemProjectile texture for the magic bolt.~~
            - ~~Logic to shoot a bolt that follows the player slowly.~~
    - ~~Mjolnir.~~
        - ~~Item texture.~~
        - ~~Player holding.~~
        - ~~ItemProjectile texture for the thunderbolt.~~
            - ~~Logic to shoot a thunderbolt in front of the player.~~
    - ~~Shield.~~
        - ~~Item texture.~~
        - ~~Player holding.~~
        - ~~ItemProjectile texture.~~
            - ~~Logic to shield a player from damage.~~

## 0.5

The unpredicted map updated

### Added

- [x] Created an entity class which acts as a base for all tiles
- [x] Added projectiles

### Changed

- [x] Moved projectile loop methods to a separate file
- [x] Merged all duplicate logic in the entity class
- [x] Changed sizes of the tiles to 16x16 and adjusted the jumping and velocity
- [x] Updated gravity logic

### Removed

- [x] Removed radians and degrees when clicking the mouse.
    - Players now only shoot items with the space-bar

### Fixed

- [x] Players can now drop down semi-solid tiles.
- [x] PLayers don't fall through semi-solid tiles

## 0.4

The Map update.

- More tiles, better build-up and more interaction.

### Added

- [x] Using TILED JSON files for the map data.
- [x] More map textures.
    - [x] Stone textures
    - [x] Connected textures
    - [x] Bridges
- [x] Repository for the map data with better control of the tiles.
- [x] Added layers to render the map

### Changed

- [x] Moved tile-items to their own repository.

### Fixed

- [x] Fixed losing the cookie ID after refreshing
    - This results in permanent Conflict error or duplicate characters.
- [ ] Fixed letting the character moonwalk when pushing 2 directions at once.

## 0.3

Character personalization/randomness update.

### Added

- [x] More character variations
    - [x] T-shape helmet
    - [x] Eyes-hole helmet
    - [x] Eye-line helmet
- [x] A walking animation for the character

### Changed

- [x] The favicon changes to the players character instead of the default knight.
- [x] Improved the image generation.
    - [x] Asset loading for different image layers.
    - [x] Layering assets on top of each other.
    - [x] Color tint manipulation of character feather.
- [x] The order which players are rendered is changed so the playing character is always on top.

### Fixed

- [x] Character image loading-glitch at first load, blinking character when changing direction.
- [x] 2 people can't join from the same IP.
    - [x] Better IP blocking using cookies to verify players.
- [x] After disconnecting, the player's ghost will be visible for certain players.
    - [x] Players are only added to the render list but not removed.