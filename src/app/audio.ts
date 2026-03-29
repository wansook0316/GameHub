type SoundEffect =
  | "ui-click"
  | "move"
  | "push"
  | "goal"
  | "undo"
  | "restart"
  | "clear"
  | "boss-clear";

type MusicMode = "menu" | "game";

const EFFECT_ASSETS: Record<SoundEffect, { src: string; volume: number }> = {
  "ui-click": { src: "/audio/sfx/ui-click.wav", volume: 0.25 },
  move: { src: "/audio/sfx/move-soft.wav", volume: 0.2 },
  push: { src: "/audio/sfx/push.wav", volume: 0.2 },
  goal: { src: "/audio/sfx/goal.wav", volume: 0.26 },
  undo: { src: "/audio/sfx/undo.wav", volume: 0.2 },
  restart: { src: "/audio/sfx/undo.wav", volume: 0.16 },
  clear: { src: "/audio/sfx/clear.wav", volume: 0.28 },
  "boss-clear": { src: "/audio/sfx/boss-clear.wav", volume: 0.3 },
};

const MUSIC_ASSETS: Record<MusicMode, { src: string; volume: number }> = {
  menu: { src: "/audio/music/menu-bgm.ogg", volume: 0.22 },
  game: { src: "/audio/music/game-bgm.ogg", volume: 0.18 },
};

export class AudioController {
  private effectPool = new Map<SoundEffect, HTMLAudioElement[]>();
  private musicPool = new Map<MusicMode, HTMLAudioElement>();
  private currentMusicMode: MusicMode | null = null;
  private unlocked = false;

  async unlock() {
    if (this.unlocked) {
      return;
    }

    this.unlocked = true;
    const seed = this.getEffect("ui-click");
    const previousVolume = seed.volume;

    seed.volume = 0;
    seed.currentTime = 0;

    try {
      await seed.play();
      seed.pause();
      seed.currentTime = 0;
    } catch {
      this.unlocked = false;
    } finally {
      seed.volume = previousVolume;
    }
  }

  async setMusicMode(mode: MusicMode) {
    await this.unlock();
    if (!this.unlocked || this.currentMusicMode === mode) {
      return;
    }

    for (const [musicMode, audio] of this.musicPool.entries()) {
      if (musicMode !== mode) {
        audio.pause();
      }
    }

    const music = this.getMusic(mode);
    music.currentTime = this.currentMusicMode === mode ? music.currentTime : 0;
    this.currentMusicMode = mode;

    try {
      await music.play();
    } catch {
      this.currentMusicMode = null;
    }
  }

  playEffect(effect: SoundEffect) {
    if (!this.unlocked) {
      return;
    }

    const audio = this.getAvailableEffectInstance(effect);
    audio.currentTime = 0;
    void audio.play().catch(() => undefined);
  }

  private getEffect(effect: SoundEffect) {
    const existing = this.effectPool.get(effect)?.[0];
    if (existing !== undefined) {
      return existing;
    }

    const asset = EFFECT_ASSETS[effect];
    const audio = new Audio(asset.src);
    audio.preload = "auto";
    audio.volume = asset.volume;
    this.effectPool.set(effect, [audio]);
    return audio;
  }

  private getAvailableEffectInstance(effect: SoundEffect) {
    const asset = EFFECT_ASSETS[effect];
    const pool = this.effectPool.get(effect) ?? [this.getEffect(effect)];
    const available = pool.find((item) => item.paused || item.ended);

    if (available !== undefined) {
      available.volume = asset.volume;
      return available;
    }

    const clone = new Audio(asset.src);
    clone.preload = "auto";
    clone.volume = asset.volume;
    pool.push(clone);
    this.effectPool.set(effect, pool);
    return clone;
  }

  private getMusic(mode: MusicMode) {
    const existing = this.musicPool.get(mode);
    if (existing !== undefined) {
      return existing;
    }

    const asset = MUSIC_ASSETS[mode];
    const audio = new Audio(asset.src);
    audio.preload = "auto";
    audio.loop = true;
    audio.volume = asset.volume;
    this.musicPool.set(mode, audio);
    return audio;
  }
}
