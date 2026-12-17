/**
 * Minimal loader for the official YouTube IFrame Player API.
 * Used only for the scrapbook background music; the video gallery never uses it.
 */

export interface YouTubePlayer {
  playVideo(): void;
  pauseVideo(): void;
  mute(): void;
  unMute(): void;
  setVolume(volume: number): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  loadVideoById(videoId: string, startSeconds?: number): void;
  cueVideoById(videoId: string, startSeconds?: number): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  getIframe(): HTMLIFrameElement;
  destroy(): void;
}

export interface YouTubePlayerOptions {
  videoId: string;
  width?: string | number;
  height?: string | number;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: (event: { target: YouTubePlayer }) => void;
    onStateChange?: (event: { data: number; target: YouTubePlayer }) => void;
    onError?: (event: { data: number; target: YouTubePlayer }) => void;
  };
}

export interface YouTubeNamespace {
  Player: new (element: HTMLElement | string, options: YouTubePlayerOptions) => YouTubePlayer;
}

interface YouTubeWindow extends Window {
  YT?: YouTubeNamespace;
  onYouTubeIframeAPIReady?: () => void;
}

const API_SCRIPT_ID = "youtube-iframe-api";
let apiPromise: Promise<YouTubeNamespace> | null = null;

export function loadYouTubeApi(timeoutMs = 12000): Promise<YouTubeNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("YouTube API needs a browser."));
  }

  const win = window as YouTubeWindow;
  if (win.YT?.Player) return Promise.resolve(win.YT);
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YouTubeNamespace>((resolve, reject) => {
    let settled = false;
    let createdScript: HTMLScriptElement | null = null;

    const finish = (action: () => void) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      action();
    };

    const fail = (message: string) => {
      finish(() => reject(new Error(message)));
      apiPromise = null;
      createdScript?.remove();
    };

    const timer = window.setTimeout(() => fail("YouTube API timed out."), timeoutMs);

    const previousCallback = win.onYouTubeIframeAPIReady;
    win.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      const yt = win.YT;
      if (yt?.Player) {
        finish(() => resolve(yt));
      } else {
        fail("YouTube API loaded without a player.");
      }
    };

    let script = document.getElementById(API_SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = API_SCRIPT_ID;
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.addEventListener("error", () => fail("YouTube API failed to load."));
      document.head.appendChild(script);
      createdScript = script;
    }
  });

  return apiPromise;
}
