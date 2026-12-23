"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { lyricsConfig } from "@/config/lyrics";
import { assetPath } from "@/lib/utils/asset";

/**
 * Memutar klip audio yang diulang dan menentukan bait lirik aktif dari currentTime.
 * Jika audio gagal dimuat/diputar, berjalan memakai timer (virtual clock) dan
 * menampilkan catatan non-fatal.
 */
export function useLyricSync() {
  const { audioSrc, clip, lines } = lyricsConfig;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const clockRef = useRef(clip.start);
  const activeRef = useRef(-1);
  const startedRef = useRef(false);
  const playingRef = useRef(false);
  const audioOkRef = useRef(true);

  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [audioOk, setAudioOk] = useState(true);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [completedOnce, setCompletedOnce] = useState(false);

  const failAudio = useCallback(() => {
    audioOkRef.current = false;
    setAudioOk(false);
  }, []);

  useEffect(() => {
    const audio = new Audio(assetPath(audioSrc));
    audio.preload = "auto";
    audio.volume = 0.55;
    audio.loop = false;
    audioRef.current = audio;

    const onError = () => failAudio();
    const onEnded = () => {
      if (!audioOkRef.current) return;
      audio.currentTime = clip.start;
      if (playingRef.current) void audio.play().catch(() => failAudio());
    };
    audio.addEventListener("error", onError);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener("error", onError);
      audio.removeEventListener("ended", onEnded);
      audioRef.current = null;
    };
  }, [audioSrc, clip.start, failAudio]);

  /** Dipanggil dari gesture "Buka undangan". */
  const start = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    setStarted(true);
    playingRef.current = true;
    setPlaying(true);
    clockRef.current = clip.start;

    const audio = audioRef.current;
    if (audio && audioOkRef.current) {
      try {
        audio.currentTime = clip.start;
      } catch {
        // Metadata belum siap; play() akan memulai dari awal.
      }
      void audio.play().catch(() => failAudio());
    }
  }, [clip.start, failAudio]);

  const toggle = useCallback(() => {
    if (!startedRef.current) {
      start();
      return;
    }
    const next = !playingRef.current;
    playingRef.current = next;
    setPlaying(next);

    if (audioOkRef.current && audioRef.current) {
      if (next) void audioRef.current.play().catch(() => failAudio());
      else audioRef.current.pause();
    }
  }, [failAudio, start]);

  useEffect(() => {
    if (!started) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.25);
      last = now;
      const audio = audioRef.current;
      let clock = clockRef.current;

      if (audioOkRef.current && audio && !audio.paused) {
        if (audio.currentTime >= clip.end) {
          audio.currentTime = clip.start;
          setCompletedOnce(true);
        }
        clock = audio.currentTime;
      } else if (playingRef.current && !audioOkRef.current) {
        clock += dt;
        if (clock >= clip.end) {
          clock = clip.start;
          setCompletedOnce(true);
        }
      } else if (audioOkRef.current && audio) {
        // Dijeda: tetap ikuti posisi audio agar tampilan konsisten.
        clock = audio.currentTime;
      }

      clockRef.current = clock;

      // Tampilkan bait hanya saat clock berada di dalam rentang from/to.
      // Di luar rentang (intro/interlude/outro) -> -1 agar lirik hilang.
      let idx = -1;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (clock >= line.from && clock < line.to) {
          idx = i;
          break;
        }
      }

      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActiveIndex(idx);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, clip.end, clip.start, lines]);

  return {
    started,
    playing,
    audioOk,
    activeIndex,
    activeLine: activeIndex >= 0 ? lines[activeIndex] : null,
    completedOnce,
    start,
    toggle,
  };
}
