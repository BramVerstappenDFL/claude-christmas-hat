# Claude Christmas hat

[![Listed on ClaudeMod](https://img.shields.io/badge/Listed%20on-ClaudeMod-10b981?style=flat-square)](https://www.claudemod.com/mods/christmas-banner)

<p align="center">
  <img src="media/demo.gif" alt="Claude in a Santa hat beside a twinkling Christmas tree, under a garland of blinking lights, with a countdown to Christmas above the Claude Code prompt" width="100%">
</p>

<p align="center"><a href="media/demo.mp4">Watch it as a video</a></p>

A Claude Code mod that decorates the prompt in December: a small pixel-art Claude in a Santa
hat, sitting on a red cushion and gazing up at a Christmas tree with twinkling lights (tapping a foot, blinking and
glancing up at the star now and then), a garland of blinking lights across
the window, and a countdown to Christmas with a bit of snow. It switches itself on on
December 1st and off again in January, so you can leave it installed all year.

```
🎅🎄  ─●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●─
🎅🎄  23 days until Christmas     *       ·          *        ·      *
```

The banner is two rows tall and adapts to the window width: the lights and snow fill whatever
room there is, and on narrower windows the countdown gets shorter ("23d to Christmas").
Collapse it any time with the `[-]` at its right.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install december-hat --marketplace BramVerstappenDFL/claude-christmas-hat
```

From a shell:

```sh
claude plugin install december-hat --marketplace BramVerstappenDFL/claude-christmas-hat
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with
`BramVerstappenDFL/claude-christmas-hat`, then Add plugin.

Answer `y` to add the marketplace, then pick a scope. New sessions show the banner; restart
sessions that were already open.

It's also listed on [ClaudeMod](https://www.claudemod.com/mods/christmas-banner).

## Notes

- The picture of Claude and the tree is drawn with the kitty graphics protocol, which Ghostty,
  kitty and terminals built on them (such as Herdr) support, and iTerm2 3.5+ in fullscreen
  rendering. Elsewhere it shows 🎅🎄 instead; the lights and text work everywhere.
- The lights pause while the window is unfocused and stay still when reduce motion is on.
- The month comes from the mod runtime's clock, which may be UTC, so the switch at the start
  and end of December can be an hour or so off from local midnight.

## License

MIT, see [LICENSE](LICENSE).
