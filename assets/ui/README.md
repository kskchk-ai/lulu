# UI Artwork Slots

## speech-bubble-lulu@3x.png

Purpose: hand-drawn Lulu speech bubble background.

Recommended file:
- transparent PNG
- 1200 x 420 px
- tail included on the lower-left side
- cream paper fill
- soft pencil outline
- subtle watercolor / colored pencil texture
- no baked-in text

Implementation slot:
- `src/shared/storybook/speechBubbleArtwork.ts`
- replace `source: null` with:

```ts
source: require("../../../assets/ui/speech-bubble-lulu@3x.png")
```

Keep the center area visually calm so text remains readable.

All dialogue that should look like Lulu is speaking should continue to use the
shared `SpeechBubble` component. This keeps future PNG replacement centralized
instead of editing every screen separately.
