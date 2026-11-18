# Observation Log: ink-in animation options

How a new note appears in the Observation Log. All four options share one base: the older notes slide
down to make room (about 0.35 s), then the new note fades in. **Option 2 is in the app.** The other three
are kept here in case the team wants to switch.

Delete and undo work the same way for every option: the note fades out and "Observation deleted · Undo"
fades in where it was. Undo brings the note back with the same ink-in. If nobody clicks Undo, after
5 seconds the line fades and the space closes. People who prefer reduced motion get no animation, only
the "✓ Recorded" button and the "Just now" label.

| Option                             | What it does                                                           | Feel                                            |
| ---------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------- |
| 1 · Opens, fades, glows            | A soft brass wash behind the note fades out over about 2 s             | Clear, a little generic                         |
| **2 · Opens, brass edge** (chosen) | A thin brass tick in the left margin fades out over about 2.4 s        | Cleanest, like a pencil mark beside a new entry |
| 3 · Opens, glows, ink dries        | Option 1, plus the text starts blurred and gold and settles into cream | The most fun that still fits the logbook look   |
| 4 · Opens, light sweeps            | A band of brass light passes across the note once                      | Too game-like for this app                      |

A middle option that wasn't mocked yet: option 2's margin tick plus option 3's ink drying, without the
background wash.

## The keyframes

```css
@keyframes fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
/* 1 and 3 */
@keyframes glow {
  from {
    background: rgba(201, 165, 90, 0.22);
  }
  to {
    background: rgba(201, 165, 90, 0);
  }
}
/* 2: on a 3px bar in the left margin */
@keyframes edge {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}
/* 3: on the note text */
@keyframes dry {
  from {
    filter: blur(2.5px);
    color: #e3c88a;
  }
  60% {
    filter: blur(0);
  }
  to {
    color: #ede6d3;
  }
}
/* 4: on a wide diagonal gradient band, background-size 250% */
@keyframes sweep {
  from {
    background-position: 120% 0;
  }
  to {
    background-position: -60% 0;
  }
}
```

Durations used in the mockups: fade 0.5 s, glow 2.2 s, edge 2.4 s, dry 1.4 s, sweep 1.3 s. The
"room opens" step animates `grid-template-rows` from `0fr` to `1fr` on a wrapper around the note.
