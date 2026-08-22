/**
 * In-App Notification Sound Manager.
 *
 * Designed to handle modern browser autoplay policies cleanly:
 * 1. Attaches a one-time user-gesture listener to unlock AudioContext / HTML5 Audio
 *    as soon as the user interacts with the app (click, keydown, touch).
 * 2. Uses Web Audio API with pre-decoded AudioBuffer for zero-latency, instant playback.
 * 3. Falls back to HTML5 Audio if Web Audio API is unavailable.
 * 4. Deduplicates playback so each unique message ID plays sound exactly once.
 * 5. Provides dev-friendly logging if autoplay policy prevents playback before interaction.
 */

class NotificationSoundManager {
  private isMuted = false;
  private audioContext: AudioContext | null = null;
  private audioBuffer: AudioBuffer | null = null;
  private isUnlocked = false;
  private isPreloading = false;
  private playedMessageIds = new Set<string>();
  private readonly MAX_TRACKED_IDS = 500;
  private readonly SOUND_URL = '/sounds/notification.mp3';

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('clean_chat_sound_muted');
        if (stored !== null) {
          this.isMuted = stored === 'true';
        }
      } catch {
        // Ignore localStorage error
      }
      this.initUserGestureUnlock();
      this.preloadAudio();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    try {
      localStorage.setItem('clean_chat_sound_muted', String(muted));
    } catch {
      // Ignore localStorage error
    }
  }

  public toggleMuted(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  /**
   * Listen for the first user interaction to unlock audio playback.
   */
  private initUserGestureUnlock(): void {
    if (typeof window === 'undefined') return;

    const unlock = () => {
      this.unlockAudio();
      // Remove listeners once unlocked
      events.forEach((event) => {
        window.removeEventListener(event, unlock, true);
      });
    };

    const events = ['click', 'keydown', 'pointerdown', 'touchstart'];
    events.forEach((event) => {
      window.addEventListener(event, unlock, { once: true, passive: true, capture: true });
    });
  }

  /**
   * Unlock AudioContext and prime audio playback within a user gesture.
   */
  public unlockAudio(): void {
    if (typeof window === 'undefined') return;

    try {
      if (!this.audioContext) {
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioContextClass) {
          this.audioContext = new AudioContextClass();
        }
      }

      if (this.audioContext && this.audioContext.state === 'suspended') {
        this.audioContext.resume().catch(() => {});
      }

      this.isUnlocked = true;

      // If buffer hasn't loaded yet, load it now
      if (!this.audioBuffer && !this.isPreloading) {
        this.preloadAudio();
      }
    } catch {
      // AudioContext not supported or restricted
    }
  }

  /**
   * Pre-fetches and decodes the audio file into memory.
   */
  private async preloadAudio(): Promise<void> {
    if (typeof window === 'undefined' || this.isPreloading || this.audioBuffer) return;

    this.isPreloading = true;

    try {
      const response = await fetch(this.SOUND_URL);
      if (!response.ok) {
        throw new Error(`Failed to load ${this.SOUND_URL}: ${response.status}`);
      }
      const arrayBuffer = await response.arrayBuffer();

      if (!this.audioContext) {
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioContextClass) {
          this.audioContext = new AudioContextClass();
        }
      }

      if (this.audioContext) {
        this.audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      }
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn('[NotificationSound] Could not pre-decode audio buffer, will use HTML5 Audio fallback:', err);
      }
    } finally {
      this.isPreloading = false;
    }
  }

  /**
   * Plays the notification sound for an incoming message.
   *
   * @param messageId Optional message ID for deduplication.
   */
  public play(messageId?: string): void {
    if (typeof window === 'undefined' || this.isMuted) return;

    // Deduplication check: Do not play if message ID has already been played
    if (messageId) {
      if (this.playedMessageIds.has(messageId)) {
        return;
      }
      this.playedMessageIds.add(messageId);

      // Bound set size
      if (this.playedMessageIds.size > this.MAX_TRACKED_IDS) {
        const oldest = Array.from(this.playedMessageIds).slice(0, 100);
        oldest.forEach((id) => this.playedMessageIds.delete(id));
      }
    }

    // 1. Preferred approach: Web Audio API with pre-decoded buffer
    if (this.audioContext && this.audioBuffer) {
      try {
        if (this.audioContext.state === 'suspended') {
          this.audioContext.resume().catch(() => {});
        }

        const source = this.audioContext.createBufferSource();
        source.buffer = this.audioBuffer;
        source.connect(this.audioContext.destination);
        source.start(0);
        return;
      } catch (err) {
        if (process.env.NODE_ENV !== 'production') {
          console.warn('[NotificationSound] Web Audio playback error, trying fallback:', err);
        }
      }
    }

    // 2. Fallback approach: HTML5 Audio
    try {
      const audio = new Audio(this.SOUND_URL);
      audio.currentTime = 0;
      const playPromise = audio.play();

      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          if (process.env.NODE_ENV !== 'production') {
            console.warn(
              '[NotificationSound] Playback prevented by browser autoplay policy. User must click or interact with the page once to enable audio.',
              err
            );
          }
        });
      }
    } catch (err) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn('[NotificationSound] Fallback audio playback failed:', err);
      }
    }
  }
}

export const notificationSound = new NotificationSoundManager();
