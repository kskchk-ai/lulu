export type PracticePresentation = {
  displayText: string;
  idleCaption: string;
  canReplay: boolean;
};

export function getPracticePresentation(
  transcript: string,
  recordingUri: string | null
): PracticePresentation {
  const spokenText = transcript.trim();
  const hasRecording = !!recordingUri;

  return {
    displayText: spokenText.length > 0 ? spokenText : "...",
    idleCaption:
      spokenText.length > 0
        ? ""
        : hasRecording
          ? "ことばにはできなかったけど、ルルがこえをまねするよ"
          : "ろくおんをほぞんできなかったら、やりなおしてね",
    canReplay: hasRecording
  };
}
