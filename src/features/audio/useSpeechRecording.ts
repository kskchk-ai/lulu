import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState
} from "expo-audio";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent
} from "expo-speech-recognition";
import type { RecordingOptions } from "expo-audio";
import { useAppStore } from "../lesson/state/useAppStore";

const RECORDING_SECONDS = 10;
const WAVEFORM_BARS = 10;
const SPEECH_SETTLE_GRACE_MS = 900;
const FILE_TRANSCRIPTION_WAIT_MS = 6000;
const CONTEXTUAL_WORDS = ["apple", "grape", "tangerine", "Apple", "Grape", "Tangerine"];

const RECORDING_OPTIONS: RecordingOptions = {
  ...RecordingPresets.HIGH_QUALITY,
  isMeteringEnabled: true
};

export function useSpeechRecording() {
  const router = useRouter();
  const saveRecordingResult = useAppStore((state) => state.saveRecordingResult);
  const recorder = useAudioRecorder(RECORDING_OPTIONS);
  const recorderState = useAudioRecorderState(recorder, 80);
  const [secondsLeft, setSecondsLeft] = useState(RECORDING_SECONDS);
  const [isRecording, setIsRecording] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [waveform, setWaveform] = useState<number[]>(
    Array.from({ length: WAVEFORM_BARS }, () => 0.18)
  );
  const transcriptRef = useRef("");
  const audioUriRef = useRef<string | null>(null);
  const didFinishRef = useRef(false);
  const isRestartingRef = useRef(false);
  const isStoppingRef = useRef(false);
  const isTranscribingRef = useRef(false);
  const transcriptionResolveRef = useRef<(() => void) | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const speechSettleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transcriptionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (speechSettleTimeoutRef.current) {
      clearTimeout(speechSettleTimeoutRef.current);
      speechSettleTimeoutRef.current = null;
    }
    if (transcriptionTimeoutRef.current) {
      clearTimeout(transcriptionTimeoutRef.current);
      transcriptionTimeoutRef.current = null;
    }
  }, []);

  const finishTranscription = useCallback(() => {
    if (!isTranscribingRef.current) {
      return;
    }

    isTranscribingRef.current = false;

    if (speechSettleTimeoutRef.current) {
      clearTimeout(speechSettleTimeoutRef.current);
      speechSettleTimeoutRef.current = null;
    }
    if (transcriptionTimeoutRef.current) {
      clearTimeout(transcriptionTimeoutRef.current);
      transcriptionTimeoutRef.current = null;
    }

    transcriptionResolveRef.current?.();
    transcriptionResolveRef.current = null;
  }, []);

  const finish = useCallback(() => {
    if (didFinishRef.current || isRestartingRef.current) {
      return;
    }

    didFinishRef.current = true;
    isStoppingRef.current = false;
    isTranscribingRef.current = false;
    setIsRecording(false);
    clearTimers();

    saveRecordingResult(transcriptRef.current.trim(), audioUriRef.current);
    router.replace("/practice");
  }, [clearTimers, router, saveRecordingResult]);

  const settleTranscriptionSoon = useCallback(() => {
    if (!isTranscribingRef.current) {
      return;
    }

    if (speechSettleTimeoutRef.current) {
      clearTimeout(speechSettleTimeoutRef.current);
    }

    speechSettleTimeoutRef.current = setTimeout(
      finishTranscription,
      SPEECH_SETTLE_GRACE_MS
    );
  }, [finishTranscription]);

  const transcribeRecording = useCallback(
    async (audioUri: string) => {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync().catch(
        () => ({ granted: false })
      );

      if (!permission.granted) {
        return;
      }

      await new Promise<void>((resolve) => {
        isTranscribingRef.current = true;
        transcriptionResolveRef.current = resolve;

        transcriptionTimeoutRef.current = setTimeout(() => {
          try {
            ExpoSpeechRecognitionModule.abort();
          } catch {
            // The recognizer may have already ended.
          }
          finishTranscription();
        }, FILE_TRANSCRIPTION_WAIT_MS);

        try {
          ExpoSpeechRecognitionModule.start({
            lang: "en-US",
            interimResults: true,
            maxAlternatives: 1,
            continuous: false,
            contextualStrings: CONTEXTUAL_WORDS,
            iosTaskHint: "dictation",
            audioSource: { uri: audioUri }
          });
        } catch {
          finishTranscription();
        }
      });
    },
    [finishTranscription]
  );

  const resetSessionRefs = useCallback(() => {
    didFinishRef.current = false;
    isRestartingRef.current = false;
    isStoppingRef.current = false;
    isTranscribingRef.current = false;
    transcriptionResolveRef.current = null;
    transcriptRef.current = "";
    audioUriRef.current = null;
  }, []);

  useSpeechRecognitionEvent("result", (event) => {
    if (!isTranscribingRef.current) {
      return;
    }

    const transcript =
      event.results
        .map((result) => result.transcript.trim())
        .filter(Boolean)
        .join(" ")
        .trim() || "";

    if (transcript.length > 0) {
      transcriptRef.current = transcript;
    }

    if (event.isFinal) {
      finishTranscription();
    }
  });

  useSpeechRecognitionEvent("end", () => {
    settleTranscriptionSoon();
  });

  useSpeechRecognitionEvent("nomatch", () => {
    settleTranscriptionSoon();
  });

  useSpeechRecognitionEvent("error", (event) => {
    if (isTranscribingRef.current && event.error !== "aborted") {
      settleTranscriptionSoon();
      return;
    }

    finishTranscription();
  });

  useEffect(() => {
    if (!isRecording) {
      return;
    }

    const metering = recorderState.metering ?? -55;
    const normalized = Math.max(0.08, Math.min(1, (metering + 60) / 52));
    setWaveform((values) => [...values.slice(1), normalized]);
  }, [isRecording, recorderState.metering]);

  const stop = useCallback(async () => {
    if (didFinishRef.current || isStoppingRef.current || isRestartingRef.current) {
      return;
    }

    isStoppingRef.current = true;
    setIsRecording(false);

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    let audioUri: string | null = recorder.uri ?? recorder.getStatus().url;

    try {
      if (recorder.isRecording) {
        await recorder.stop();
      }
    } catch {
      // Keep any URI already reported by the recorder.
    }

    audioUri = recorder.uri ?? recorder.getStatus().url ?? audioUri;
    audioUriRef.current = audioUri;

    await setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true
    }).catch(() => undefined);

    if (audioUri) {
      await transcribeRecording(audioUri);
    }

    finish();
  }, [finish, recorder, transcribeRecording]);

  const start = useCallback(async () => {
    clearTimers();
    resetSessionRefs();
    setSecondsLeft(RECORDING_SECONDS);
    setErrorMessage(null);
    setWaveform(Array.from({ length: WAVEFORM_BARS }, () => 0.18));

    try {
      ExpoSpeechRecognitionModule.abort();
    } catch {
      // Speech recognition may not be running.
    }

    const recordingPermission = await requestRecordingPermissionsAsync().catch(
      () => ({ granted: false })
    );
    const speechPermission = await ExpoSpeechRecognitionModule.requestPermissionsAsync().catch(
      () => ({ granted: false })
    );

    if (!recordingPermission.granted || !speechPermission.granted) {
      setErrorMessage("マイクとおんせいにんしきをつかえるようにして、ルルにこえをきかせてね。");
      return;
    }

    try {
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true
      });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setIsRecording(true);
    } catch {
      setErrorMessage("ろくおんをはじめられなかったよ。もういちどためしてね。");
      return;
    }

    timerRef.current = setInterval(() => {
      setSecondsLeft((value) => {
        if (value <= 1) {
          void stop();
          return 0;
        }

        return value - 1;
      });
    }, 1000);
  }, [clearTimers, recorder, resetSessionRefs, stop]);

  const restart = useCallback(async () => {
    if (isRestartingRef.current) {
      return;
    }

    isRestartingRef.current = true;
    clearTimers();
    setIsRecording(false);

    try {
      ExpoSpeechRecognitionModule.abort();
    } catch {
      // STT may already be stopped.
    }

    try {
      if (recorder.isRecording) {
        await recorder.stop();
      }
    } catch {
      // The recorder may already be stopped during fast retries.
    }

    await start();
  }, [clearTimers, recorder, start]);

  useEffect(() => {
    start();

    return () => {
      clearTimers();
      try {
        ExpoSpeechRecognitionModule.abort();
      } catch {
        // Nothing to clean up if STT never started.
      }
      try {
        if (recorder.isRecording) {
          void recorder.stop();
        }
      } catch {
        // Nothing to clean up if recording never started.
      }
    };
  }, [clearTimers, recorder, start]);

  return {
    secondsLeft,
    isRecording,
    waveform,
    errorMessage,
    restart,
    stop
  };
}
