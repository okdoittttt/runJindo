# runjindo

A Claude Code mod that puts a pixel-art white Jindo dog (Baekgu) beside the working spinner. The more tokens the model streams, the faster the dog runs.

클로드 코드가 일하는 동안 스피너 옆에서 진돗개가 달립니다. 토큰이 많이 나올수록 더 빨리 달립니다.

Running while Claude works (rendered from the mod's own sprite code):

![The dog running](assets/demo.gif)

Resting above the prompt between turns:

![The dog sitting](assets/sit.png)

> These images are rendered from the mod's frames, not a recording of a real terminal. Fonts and spacing in your terminal will differ slightly.

## What it does

- Draws a 24-cell-wide, 6-row dog (white fur, light-gray shading, curled tail) to the left of the spinner line while a turn runs. The spinner text is unchanged.
- Speed follows the token rate: streamed characters (reply, thinking, tool input) are counted at 4 characters per token over the last 1.5 seconds. This is an estimate, not the exact count Claude Code shows.
- With no tokens streaming (a tool is running) the dog trots slowly. Each 60 tokens per second adds one stride per second, up to 4.5.
- Each leg is animated as two bones with a stance-and-swing foot path, and the body, head and tail bob with the stride. Speed streaks appear behind the dog when it really runs. It keeps running when the terminal loses focus, and rests only while reduced motion is on.
- Between turns the dog sits above the prompt, haunches on the ground, until the next turn starts.
- Terminal only; other surfaces keep the plain spinner.

## Tuning

Edit the constants at the top of `hooks/dog.tsx`: `BASE_STRIDES`, `TOKENS_PER_STRIDE`, `MAX_STRIDES`, `WINDOW_TICKS`.

## Files

- `hooks/register.tsx`: token counting, spinner placement, and the resting dog above the prompt. Token counting and spinner placement are adapted from taxi-horse (see Credits).
- `hooks/dog.tsx`: the sprite and the animation.
- `types/index.d.ts`: the type of the one value kept in session state.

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

The idea of a pixel animal that runs faster with token usage, and the approach in `hooks/register.tsx` (counting streamed characters in `turn.step` and rendering a surface module beside the spinner) and the timer structure in `hooks/dog.tsx`, are based on [taxi-horse](https://github.com/felix980131/taxi-horse) by felix980131 (MIT). Thank you!

The Jindo sprite, the skeletal run cycle, the sitting pose and the resting-dog-above-the-prompt behavior are original to this project.

## License

MIT. Includes the copyright notice of taxi-horse, see `LICENSE`.
