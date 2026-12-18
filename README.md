# runjindo

A Claude Code mod that puts a pixel-art pet beside the working spinner: a white Jindo dog (Baekgu) or a gray tabby cat (Catday). The more tokens the model streams, the faster it runs.

클로드 코드가 일하는 동안 스피너 옆에서 진돗개나 고양이가 달립니다. 토큰이 많이 나올수록 더 빨리 달립니다.

## Characters

| Character | Running while Claude works | Resting above the prompt between turns |
| --- | --- | --- |
| `jindo` (default) | ![The Jindo running](assets/jindo/demo.gif) | ![The Jindo sitting](assets/jindo/sit.png) |
| `catday` | ![Catday running](assets/catday/demo.gif) | ![Catday lying down](assets/catday/sit.png) |

> These images are rendered from the mod's frames, not a recording of a real terminal. Fonts and spacing in your terminal will differ slightly.

To pick one, run `/config`, search for `character`, and choose `jindo` or `catday` in the **Character · runjindo** row. The mod reloads with the new character.

## What it does

- Draws a 24-cell-wide, 6-row pet to the left of the spinner line while a turn runs. The spinner text is unchanged.
- Speed follows the token rate: streamed characters (reply, thinking, tool input) are counted at 4 characters per token over the last 1.5 seconds. This is an estimate, not the exact count Claude Code shows.
- With no tokens streaming (a tool is running) the pet trots slowly. Each 60 tokens per second adds one stride per second, up to 4.5.
- The Jindo's legs are animated as two bones with a stance-and-swing foot path, and its body, head and tail bob with the stride. Catday is a flip-book of the 16 frames of one stride. Speed streaks appear behind the pet when it really runs. It keeps running when the terminal loses focus, and rests only while reduced motion is on.
- Between turns the pet rests above the prompt until the next turn starts: the Jindo sits, Catday lies down with its tail wrapped along the ground.
- Terminal only; other surfaces keep the plain spinner.

## Tuning

Edit the constants at the top of `hooks/pet.tsx`: `BASE_STRIDES`, `TOKENS_PER_STRIDE`, `MAX_STRIDES`, `WINDOW_TICKS`.

## Adding a character

1. Add `hooks/characters/<name>.ts` exporting a `Character` (see `hooks/sprite.ts`): `run(g, phase)` draws the stride at a phase from 0 up to 1, `sit(g)` the rest between turns.
2. Add it to `CHARACTERS` in `hooks/pet.tsx`.
3. Add its name to the `character` option's `options` in `.claude-plugin/plugin.json`.
4. Put its renders in `assets/<name>/`.

## Files

- `hooks/register.tsx`: token counting, spinner placement, the resting pet above the prompt, and the `character` option. Token counting and spinner placement are adapted from taxi-horse (see Credits).
- `hooks/pet.tsx`: the frame clock, the speed and the speed streaks, and which character is drawn.
- `hooks/sprite.ts`: the 24 × 12 half-block canvas the characters draw on.
- `hooks/characters/jindo.ts`: the Jindo, drawn from code with a skeletal run cycle.
- `hooks/characters/catday.ts`: Catday, as letter maps of its frames.
- `types/index.d.ts`: the types of the values kept in session state.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install runjindo --marketplace okdoittttt/runJindo
```

From a shell:

```
claude plugin install runjindo --marketplace okdoittttt/runJindo
```

## Credits

The idea of a pixel animal that runs faster with token usage, and the approach in `hooks/register.tsx` (counting streamed characters in `turn.step` and rendering a surface module beside the spinner) and the timer structure in `hooks/pet.tsx`, are based on [taxi-horse](https://github.com/felix980131/taxi-horse) by felix980131 (MIT). Thank you!

The Jindo sprite, the skeletal run cycle, the sitting pose and the resting-dog-above-the-prompt behavior are original to this project.

## License

MIT. Includes the copyright notice of taxi-horse, see `LICENSE`.
