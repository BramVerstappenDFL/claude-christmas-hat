# Claude Christmas hat

A Claude Code mod that decorates the prompt in December: a small pixel-art Claude wearing a
Santa hat next to a Christmas tree with twinkling lights, a garland of blinking lights across
the window, and a countdown to Christmas with a bit of snow. It switches itself on on
December 1st and off again in January, so you can leave it installed all year.

```
🎅🎄  ─●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●─
🎅🎄  Claude is wearing the hat this month · 23 days until Christmas   *    ·
```

The banner is two rows tall and adapts to the window width: on narrower windows the text gets
shorter ("Merry December · 23d to Christmas"), and on very narrow ones only the countdown stays.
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

## Notes

- The picture of Claude and the tree is drawn with the kitty graphics protocol, which Ghostty,
  kitty and terminals built on them (such as Herdr) support, and iTerm2 3.5+ in fullscreen
  rendering. Elsewhere it shows 🎅🎄 instead; the lights and text work everywhere.
- The lights pause while the window is unfocused and stay still when reduce motion is on.
- The month comes from the mod runtime's clock, which may be UTC, so the switch at the start
  and end of December can be an hour or so off from local midnight.

## License

MIT, see [LICENSE](LICENSE).
