# Fretmate design: "The string is the interface"

A dark stage, one light on the instrument. Everything that moves, moves like a string: it is
plucked, rings and settles. The recurring motif is a bundle of thin lines that carries the sound.

## Colour
| Token | Value | Use |
| --- | --- | --- |
| night | #0b0d14 | background, near-black with a blue cast |
| surface | #141826 | panels |
| raised | #1e2436 | controls |
| line | rgba(243, 237, 226, 0.10) | hairlines |
| cream | #f3ede2 | text, resting strings |
| muted | #9aa3b8 | secondary text (4.5:1 or better on night and surface) |
| flat | #6fb7ff | pitch too low: cold |
| sharp | #ff7a5c | pitch too high: hot |
| tuned | #63e6ae | in tune |
| amber | #ffb454 | brand accent, primary actions, accented beat |

Colour never carries meaning alone: a word, an icon or a position always says the same.
Soft radial glows in deep blue and amber give depth, slowly drifting. No card grid by default:
content sits on the stage, panels only where grouping needs them.

## Type
Bricolage Grotesque for display and text, JetBrains Mono for figures. Big, confident sizes; the
one thing that matters on a screen is unmistakable.

## Motion
- Pluck: fast attack, ringing decay. Used for splash, selection, the detected string, saved sessions.
- Settle: springs without bounce for layout and sheets.
- Everything interactive reacts within 100 ms. Continuous motion only where there is sound or time.
- Reduced motion: same end states, short fades, no continuous movement.
- Animate transforms, opacity and SVG path data from one shared frame loop; pause off-screen
  and on hidden tabs. 60 fps on a mid-range phone.

## Screens
- **Splash:** still strings, one pluck runs through them, the bundle swells into a flowing wave with
  drifting glows, then calms and becomes the rule under the Fretmate wordmark. About 2 s, tap skips,
  the app rises from behind it. The first painted frame is already the night background.
- **Tuner:** our own drawn neck and headstock in perspective, six strings running down the screen.
  The played string vibrates. Above it two waves: yours and the target's. Off pitch they drift against
  each other, cold or hot; closing in, they slide together; in tune they fuse into one bright line with
  a burst through the neck. The peg to turn lights up and rotates the way to turn it.
  A sheet picks the tuning: Standard, Drop D, Double Drop D, DADGAD, Open D, Open G, Half step down.
- **Metronome:** one large dial. Dragging round it sets the tempo; the bar is a ring of segments, the
  beat sends a ripple outwards, the accent a warmer, larger one.
- **Practice:** the running session is a ring of vibrating string that fills towards the daily goal.
  The week is seven strings; the more you played, the longer and brighter they glow.
- **Navigation:** floating bar with an indicator that slides like a slide on a string; slim rail on wide screens.
