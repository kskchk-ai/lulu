import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AudioPlayer } from "expo-audio";

const LULU_ALIEN_PLAYBACK_RATE = 1.28;
const PLAYER_LOAD_WAIT_MS = 3500;
const PLAYER_START_WAIT_MS = 1800;

function wait(milliseconds: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function waitForPlayerLoad(player: AudioPlayer) {
  return new Promise<boolean>((resolve) => {
    let elapsed = 0;
    const interval = setInterval(() => {
      elapsed += 80;
      const status = player.currentStatus;

      if (status.error) {
        clearInterval(interval);
        resolve(false);
        return;
      }

      if (status.isLoaded || status.duration > 0 || player.duration > 0) {
        clearInterval(interval);
        resolve(true);
        return;
      }

      if (elapsed >= PLAYER_LOAD_WAIT_MS) {
        clearInterval(interval);
        resolve(false);
      }
    }, 80);
  });
}

function waitForPlaybackToStart(player: AudioPlayer) {
  return new Promise<boolean>((resolve) => {
    let elapsed = 0;
    const interval = setInterval(() => {
      elapsed += 80;
      const status = player.currentStatus;
      const hasStarted =
        status.playing ||
        player.playing ||
        status.currentTime > 0.03 ||
        player.currentTime > 0.03;

      if (hasStarted) {
        clearInterval(interval);
        resolve(true);
        return;
      }

      if (status.error || elapsed >= PLAYER_START_WAIT_MS) {
        clearInterval(interval);
        resolve(false);
      }
    }, 80);
  });
}

function waitForPlaybackToFinish(player: AudioPlayer) {
  return new Promise<void>((resolve) => {
    let timeout: ReturnType<typeof setTimeout> | null = null;
    let interval: ReturnType<typeof setInterval> | null = null;
    let resolved = false;

    const finish = () => {
      if (resolved) {
        return;
      }

      resolved = true;
      if (interval) {
        clearInterval(interval);
      }
      if (timeout) {
        clearTimeout(timeout);
      }
      resolve();
    };

    interval = setInterval(() => {
      const status = player.currentStatus;
      const duration = status.duration || player.duration;
      const currentTime = status.currentTime || player.currentTime;
      const playing = status.playing || player.playing;
      const hasReachedEnd =
        duration > 0 && currentTime >= Math.max(0, duration - 0.05);

      if (!playing && currentTime > 0) {
        finish();
        return;
      }

      if (hasReachedEnd) {
        finish();
      }
    }, 120);

    timeout = setTimeout(finish, 12_000);
  });
}

export function useLuluAudioPlayback(recordingUri: string | null) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playCount, setPlayCount] = useState(0);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const isPlayingRef = useRef(false);
  const playerRef = useRef<AudioPlayer | null>(null);
  const playbackTokenRef = useRef(0);

  const release = useCallback(() => {
    if (playerRef.current) {
      try {
        playerRef.current.pause();
        playerRef.current.remove();
      } catch {
        // The player can already be released during fast screen transitions.
      }
      playerRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(() => {
    playbackTokenRef.current += 1;
    release();
    isPlayingRef.current = false;
    setIsPlaying(false);
  }, [release]);

  const setPlaybackState = useCallback((playing: boolean) => {
    isPlayingRef.current = playing;
    setIsPlaying(playing);
  }, []);

  const playLuluReplay = useCallback(async () => {
    if (!recordingUri || isPlayingRef.current) {
      return false;
    }

    const playbackToken = playbackTokenRef.current + 1;
    playbackTokenRef.current = playbackToken;
    setPlaybackState(true);
    setPlaybackError(null);
    setPlayCount(0);
    let didPlay = false;

    try {
      await setAudioModeAsync({
        allowsRecording: false,
        interruptionMode: "duckOthers",
        playsInSilentMode: true
      });

      for (let attempt = 1; attempt <= 3; attempt += 1) {
        if (playbackTokenRef.current !== playbackToken) {
          return false;
        }

        release();
        const player = createAudioPlayer(
          { uri: recordingUri },
          { keepAudioSessionActive: true, updateInterval: 120 }
        );
        playerRef.current = player;
        player.volume = 0.96;
        player.loop = false;
        player.shouldCorrectPitch = false;

        setPlayCount(1);
        const loaded = await waitForPlayerLoad(player);
        if (!loaded) {
          continue;
        }

        player.setPlaybackRate(LULU_ALIEN_PLAYBACK_RATE);
        await player.seekTo(0).catch(() => undefined);
        player.play();

        const started = await waitForPlaybackToStart(player);
        if (!started) {
          await wait(140);
          continue;
        }

        await waitForPlaybackToFinish(player);
        didPlay = true;
        break;
      }

      if (!didPlay && playbackTokenRef.current === playbackToken) {
        setPlaybackError("おとがでなかったら、もういちどきいてみてね。");
      }
    } finally {
      if (playbackTokenRef.current === playbackToken) {
        setPlaybackState(false);
      }
    }

    return didPlay;
  }, [recordingUri, release, setPlaybackState]);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [stopPlayback]);

  return {
    isPlaying,
    playCount,
    playbackError,
    playLuluReplay,
    stopPlayback
  };
}
