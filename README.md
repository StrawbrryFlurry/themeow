# Themeow 🐾

**[Open Themeow](https://strawbrryflurry.github.io/themeow/)**

Find the colors you love, then wear them everywhere. Pick one to three colors, shuffle the rest, and see them in an editor, a terminal and on a desktop. Click anything there to change its color, compare what you like, and take the result with you as a link or a theme for VS Code, Rider, kitty and Starship.

There is no server: a link holds the whole theme after the `#`, where not even the host sees it.

## Development

```sh
bun ci          # install exactly what's in bun.lock
bun start       # http://localhost:4200
bun run test
bun run build
```

Every push to the main branch is tested and published to GitHub Pages.

Install scripts of dependencies are blocked and new releases wait a week, see `bunfig.toml`.
