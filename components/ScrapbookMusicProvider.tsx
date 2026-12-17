"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import {
  getScrapbookMusic,
  type ScrapbookMusicConfig,
  type ScrapbookMusicLabels,
  type ScrapbookTrack,
} from "@/lib/scrapbook-music";
import { loadYouTubeApi, type YouTubePlayer } from "@/lib/youtube";

export type MusicSourceState = "loading" | "ready" | "unavailable";

interface ScrapbookMusicContextValue {
  config: ScrapbookMusicConfig;
  labels: ScrapbookMusicLabels;
  tracks: ScrapbookTrack[];
  trackIndex: number;
  activeTrack: ScrapbookTrack;
  setHost: (node: HTMLDivElement | null) => void;
  playerReady: boolean;
  sourceState: MusicSourceState;
  playbackState: number;
  playing: boolean;
  unavailable: boolean;
  blocked: boolean;
  wantsPlay: boolean;
  volume: number;
  isMuted: boolean;
  videoOpen: boolean;
  timing: { current: number; duration: number };
  setVideoOpen: Dispatch<SetStateAction<boolean>>;
  togglePlay: () => void;
  toggleMute: () => void;
  handleVolume: (value: number) => void;
  seekTo: (seconds: number) => void;
  /** Switch to a song in the playlist and play it from its best part. */
  selectTrack: (index: number) => void;
  /** Move to the next song in the playlist and play it from its best part. */
  nextTrack: () => void;
  /** Called when Joy opens the storybook: starts the shared soundtrack. */
  beginStorybook: () => void;
  /** Called when she replays the storybook: wait on the cover until she opens it again. */
  pauseForCover: () => void;
}

const ScrapbookMusicContext = createContext<ScrapbookMusicContextValue | null>(null);

export function useScrapbookMusic(): ScrapbookMusicContextValue {
  const context = useContext(ScrapbookMusicContext);
  if (!context) {
    throw new Error("useScrapbookMusic must be used inside ScrapbookMusicProvider.");
  }
  return context;
}

const INTERACTION_EVENTS: readonly (keyof WindowEventMap)[] = [
  "pointerdown",
  "keydown",
  "touchstart",
];

function readPlayerState(player: YouTubePlayer): number {
  try {
    return player.getPlayerState();
  } catch {
    return -1;
  }
}

/**
 * One persistent romantic playlist player for the whole anniversary
 * experience. It sits above both the storybook and the scrapbook, so the
 * current song keeps its place when pages turn, when the films start, and
 * when Joy steps into the scrapbook. When a song ends, the next song plays
 * from its best part.
 */
export default function ScrapbookMusicProvider({
  storybookVisible,
  children,
}: {
  storybookVisible: boolean;
  children: ReactNode;
}) {
  const config = getScrapbookMusic();
  const labels = config.labels;
  const tracks = config.tracks;
  const firstTrack = tracks[0];

  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const blockedTimerRef = useRef<number | null>(null);
  const intentRef = useRef({
    wantsPlay: false,
    volume: config.defaultVolume,
    muted: false,
  });
  const userPausedRef = useRef(false);
  const trackIndexRef = useRef(0);
  const lastTimeRef = useRef(firstTrack.startSeconds);
  const recoverRef = useRef({ attempts: 0, pausedSince: 0, bufferingSince: 0, lastAttempt: 0 });

  const [playerReady, setPlayerReady] = useState(false);
  const [sourceState, setSourceState] = useState<MusicSourceState>("loading");
  const [playbackState, setPlaybackState] = useState(-1);
  const [volume, setVolume] = useState(config.defaultVolume);
  const [isMuted, setIsMuted] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [bookOpened, setBookOpened] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [timing, setTiming] = useState({
    current: firstTrack.startSeconds,
    duration: firstTrack.durationSeconds,
  });

  const activeTrack = tracks[trackIndex] ?? firstTrack;
  const playing = playbackState === 1 || playbackState === 3;
  const unavailable = sourceState === "unavailable";
  // The playlist waits until Joy opens the book (or starts browsing the scrapbook).
  const wantsPlay = interacted && !userPaused && (!storybookVisible || bookOpened);

  const clearBlockedTimer = useCallback(() => {
    if (blockedTimerRef.current !== null) {
      window.clearTimeout(blockedTimerRef.current);
      blockedTimerRef.current = null;
    }
  }, []);

  const armBlockedTimer = useCallback(() => {
    clearBlockedTimer();
    blockedTimerRef.current = window.setTimeout(() => {
      blockedTimerRef.current = null;
      const current = playerRef.current;
      if (!current || !intentRef.current.wantsPlay) return;
      const state = readPlayerState(current);
      if (state !== 1 && state !== 3) setBlocked(true);
    }, 3000);
  }, [clearBlockedTimer]);

  // Remember the visitor's first interaction (browser autoplay rules).
  useEffect(() => {
    if (interacted) return;
    const markInteracted = () => setInteracted(true);
    INTERACTION_EVENTS.forEach((name) => {
      window.addEventListener(name, markInteracted, { capture: true, passive: true });
    });
    return () => {
      INTERACTION_EVENTS.forEach((name) => {
        window.removeEventListener(name, markInteracted, { capture: true });
      });
    };
  }, [interacted]);

  useEffect(() => {
    intentRef.current.wantsPlay = wantsPlay;
  }, [wantsPlay]);

  useEffect(() => clearBlockedTimer, [clearBlockedTimer]);

  // Never leave the storybook locked if the YouTube player cannot load.
  useEffect(() => {
    if (playerReady || sourceState !== "loading") return;
    const timer = window.setTimeout(() => {
      setSourceState((current) => (current === "loading" ? "unavailable" : current));
    }, 10000);
    return () => window.clearTimeout(timer);
  }, [playerReady, sourceState]);

  // Create the single YouTube player once. It is mounted in the scrapbook
  // dock host, which stays in the DOM (only faded out) while the storybook is open.
  useEffect(() => {
    if (!host) return;
    let cancelled = false;
    let player: YouTubePlayer | null = null;
    let mount: HTMLDivElement | null = null;

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;

        mount = document.createElement("div");
        host.appendChild(mount);

        player = new YT.Player(mount, {
          videoId: firstTrack.youtubeId,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 0,
            controls: 1,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            start: firstTrack.startSeconds,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              const target = event.target;
              playerRef.current = target;
              const index = trackIndexRef.current;
              const track = tracks[index] ?? firstTrack;
              try {
                const frame = target.getIframe();
                frame.setAttribute("allow", "autoplay; encrypted-media; picture-in-picture");
                frame.setAttribute("title", labels.videoTitle);
              } catch {
                // The iframe still works without these extra hints.
              }
              try {
                target.setVolume(
                  intentRef.current.volume > 0 ? intentRef.current.volume : config.defaultVolume,
                );
                if (intentRef.current.muted) target.mute();
                // The first song is already loaded at its best part through the
                // start parameter. Keep it ready so playVideo() inside the tap
                // starts it at once, including on iPhone Safari.
                if (index !== 0) {
                  target.cueVideoById(track.youtubeId, track.startSeconds);
                }
              } catch {
                // Volume and seeking are best-effort on every browser.
              }
              setPlayerReady(true);
              setSourceState("ready");
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const state = event.data;
              setPlaybackState(state);
              if (state === 1 || state === 3) {
                setSourceState("ready");
                setBlocked(false);
              }
              if (state === 1) {
                recoverRef.current.attempts = 0;
                recoverRef.current.pausedSince = 0;
                recoverRef.current.bufferingSince = 0;
              }
              if (state === 0 && intentRef.current.wantsPlay) {
                // The song ended: move to the next one and start at its best part.
                const nextIndex = (trackIndexRef.current + 1) % tracks.length;
                const next = tracks[nextIndex] ?? firstTrack;
                trackIndexRef.current = nextIndex;
                lastTimeRef.current = next.startSeconds;
                recoverRef.current = { attempts: 0, pausedSince: 0, bufferingSince: 0, lastAttempt: 0 };
                setTrackIndex(nextIndex);
                setTiming({ current: next.startSeconds, duration: next.durationSeconds });
                try {
                  event.target.loadVideoById(next.youtubeId, next.startSeconds);
                  event.target.playVideo();
                } catch {
                  // The play and next buttons remain available.
                }
              }
            },
            onError: (event) => {
              if (cancelled) return;
              // 100, 101, 150 and 153 mean the video itself cannot be embedded.
              // Other codes can be temporary playback errors, so keep the
              // controls available and let Joy try again.
              if (event.data === 100 || event.data === 101 || event.data === 150 || event.data === 153) {
                clearBlockedTimer();
                setSourceState("unavailable");
              } else {
                setBlocked(true);
              }
            },
          },
        });
        playerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) setSourceState("unavailable");
      });

    return () => {
      cancelled = true;
      playerRef.current = null;
      if (player) {
        try {
          player.destroy();
        } catch {
          // The iframe may already be gone.
        }
      }
      mount?.remove();
    };
  }, [
    clearBlockedTimer,
    config.defaultVolume,
    firstTrack,
    host,
    labels.videoTitle,
    tracks,
  ]);

  const attemptPlay = useCallback(() => {
    if (unavailable) return;
    const player = playerRef.current;
    if (!player || !playerReady) return;
    recoverRef.current.attempts = 0;
    recoverRef.current.pausedSince = 0;
    recoverRef.current.bufferingSince = 0;
    setBlocked(false);
    try {
      player.playVideo();
    } catch {
      setBlocked(true);
      return;
    }
    armBlockedTimer();
  }, [armBlockedTimer, playerReady, unavailable]);

  // Keep the soundtrack playing whenever Joy wants it: from the moment she
  // opens the storybook, through every page turn and the films, and in the
  // scrapbook. Page changes never pause or restart it.
  useEffect(() => {
    if (!playerReady) return;
    const player = playerRef.current;
    if (!player) return;
    if (!wantsPlay || unavailable) return;
    const state = readPlayerState(player);
    if (state === 1 || state === 3) return;
    attemptPlay();
  }, [attemptPlay, playerReady, unavailable, wantsPlay]);

  const switchToTrack = useCallback(
    (index: number) => {
      if (unavailable || tracks.length === 0) return;
      const nextIndex = ((index % tracks.length) + tracks.length) % tracks.length;
      const next = tracks[nextIndex] ?? firstTrack;
      trackIndexRef.current = nextIndex;
      lastTimeRef.current = next.startSeconds;
      recoverRef.current = { attempts: 0, pausedSince: 0, bufferingSince: 0, lastAttempt: 0 };
      setTrackIndex(nextIndex);
      setTiming({ current: next.startSeconds, duration: next.durationSeconds });
      clearBlockedTimer();
      setBlocked(false);
      userPausedRef.current = false;
      intentRef.current.wantsPlay = true;
      setInteracted(true);
      setUserPaused(false);

      const player = playerRef.current;
      if (!player || !playerReady) return;
      try {
        // loadVideoById starts the new song from its best part inside the click.
        player.loadVideoById(next.youtubeId, next.startSeconds);
        player.playVideo();
      } catch {
        setBlocked(true);
        return;
      }
      armBlockedTimer();
    },
    [armBlockedTimer, clearBlockedTimer, firstTrack, playerReady, tracks, unavailable],
  );

  const selectTrack = useCallback(
    (index: number) => {
      switchToTrack(index);
    },
    [switchToTrack],
  );

  const nextTrack = useCallback(() => {
    if (unavailable || tracks.length === 0) return;
    switchToTrack((trackIndexRef.current + 1) % tracks.length);
  }, [switchToTrack, tracks.length, unavailable]);

  const togglePlay = useCallback(() => {
    if (unavailable) return;
    const player = playerRef.current;
    const state = player ? readPlayerState(player) : -1;
    if (state === 1 || state === 3) {
      clearBlockedTimer();
      userPausedRef.current = true;
      intentRef.current.wantsPlay = false;
      try {
        player?.pauseVideo();
      } catch {
        // The paused UI stays in sync on the next state change.
      }
      setUserPaused(true);
      return;
    }
    userPausedRef.current = false;
    intentRef.current.wantsPlay = true;
    setUserPaused(false);
    attemptPlay();
  }, [attemptPlay, clearBlockedTimer, unavailable]);

  const toggleMute = useCallback(() => {
    const next = !intentRef.current.muted;
    intentRef.current.muted = next;
    setIsMuted(next);
    const player = playerRef.current;
    if (!player) return;
    try {
      if (next) {
        player.mute();
      } else {
        const target =
          intentRef.current.volume > 0 ? intentRef.current.volume : config.defaultVolume;
        if (intentRef.current.volume <= 0) {
          intentRef.current.volume = target;
          setVolume(target);
        }
        player.unMute();
        player.setVolume(target);
      }
    } catch {
      // Applied again on the next interaction.
    }
  }, [config.defaultVolume]);

  const handleVolume = useCallback((value: number) => {
    const next = Math.min(100, Math.max(0, Math.round(value)));
    intentRef.current.volume = next;
    setVolume(next);
    if (next > 0 && intentRef.current.muted) {
      intentRef.current.muted = false;
      setIsMuted(false);
    }
    const player = playerRef.current;
    if (!player) return;
    try {
      player.setVolume(next);
      if (!intentRef.current.muted) player.unMute();
    } catch {
      // Some phones (for example iPhone) only allow hardware volume buttons.
    }
  }, []);

  const seekTo = useCallback((seconds: number) => {
    setTiming((previous) => ({ ...previous, current: seconds }));
    const player = playerRef.current;
    if (!player) return;
    try {
      player.seekTo(seconds, true);
    } catch {
      // Seeking is optional; playback continues if it fails.
    }
  }, []);

  const beginStorybook = useCallback(() => {
    userPausedRef.current = false;
    intentRef.current.wantsPlay = true;
    recoverRef.current.attempts = 0;
    setInteracted(true);
    setBookOpened(true);
    setUserPaused(false);
    attemptPlay();
  }, [attemptPlay]);

  const pauseForCover = useCallback(() => {
    clearBlockedTimer();
    userPausedRef.current = true;
    intentRef.current.wantsPlay = false;
    try {
      playerRef.current?.pauseVideo();
    } catch {
      // Nothing to pause yet.
    }
    setUserPaused(true);
  }, [clearBlockedTimer]);

  // Remember where the song is, so a stalled player can resume near that spot.
  useEffect(() => {
    if (!playerReady) return;
    const interval = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const state = readPlayerState(player);
        if (state === 1 || state === 3) {
          const current = player.getCurrentTime();
          if (current > 0) lastTimeRef.current = current;
        }
      } catch {
        // The player can be between states while loading.
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [playerReady]);

  // While the storybook is open the player is hidden, so a pause or a stall is
  // never something Joy asked for. Nudge it back to play, and as a last resort
  // reload the current song near where it stopped so the soundtrack keeps going.
  useEffect(() => {
    if (!playerReady || !storybookVisible || unavailable) return;
    const interval = window.setInterval(() => {
      if (!intentRef.current.wantsPlay || userPausedRef.current) return;
      const player = playerRef.current;
      if (!player) return;
      const state = readPlayerState(player);
      const now = Date.now();
      const recover = recoverRef.current;
      if (state === 1) {
        recover.attempts = 0;
        recover.pausedSince = 0;
        recover.bufferingSince = 0;
        return;
      }
      if (state === 3) {
        recover.pausedSince = 0;
        if (!recover.bufferingSince) {
          recover.bufferingSince = now;
          return;
        }
        if (now - recover.bufferingSince < 9000) return;
      } else {
        recover.bufferingSince = 0;
        if (state !== 0 && state !== 2 && state !== 5) return;
        if (!recover.pausedSince) {
          recover.pausedSince = now;
          return;
        }
        if (now - recover.pausedSince < 1200) return;
      }
      if (now - recover.lastAttempt < 2500) return;
      if (recover.attempts >= 4) {
        setBlocked(true);
        return;
      }
      recover.attempts += 1;
      recover.lastAttempt = now;
      recover.pausedSince = 0;
      recover.bufferingSince = 0;
      const track = tracks[trackIndexRef.current] ?? firstTrack;
      try {
        if (recover.attempts === 1) {
          player.playVideo();
        } else {
          const resumeAt =
            recover.attempts === 2
              ? Math.max(
                  track.startSeconds,
                  Math.floor(lastTimeRef.current || track.startSeconds),
                )
              : track.startSeconds;
          player.loadVideoById(track.youtubeId, resumeAt);
          player.playVideo();
        }
      } catch {
        setBlocked(true);
      }
    }, 1500);
    return () => window.clearInterval(interval);
  }, [firstTrack, playerReady, storybookVisible, tracks, unavailable]);

  // Read the play position for the scrapbook progress bars.
  useEffect(() => {
    if (!playerReady || storybookVisible) return;
    const tick = () => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const current = player.getCurrentTime() || 0;
        const duration = player.getDuration() || 0;
        setTiming((previous) => {
          if (previous.duration === duration && Math.abs(previous.current - current) < 0.4) {
            return previous;
          }
          return { current, duration };
        });
      } catch {
        // The player can be between states while loading.
      }
    };
    tick();
    const interval = window.setInterval(tick, 500);
    return () => window.clearInterval(interval);
  }, [playerReady, storybookVisible]);

  return (
    <ScrapbookMusicContext.Provider
      value={{
        config,
        labels,
        tracks,
        trackIndex,
        activeTrack,
        setHost,
        playerReady,
        sourceState,
        playbackState,
        playing,
        unavailable,
        blocked,
        wantsPlay,
        volume,
        isMuted,
        videoOpen,
        timing,
        setVideoOpen,
        togglePlay,
        toggleMute,
        handleVolume,
        seekTo,
        selectTrack,
        nextTrack,
        beginStorybook,
        pauseForCover,
      }}
    >
      {children}
    </ScrapbookMusicContext.Provider>
  );
}
