// This player is only loaded by the venue display and the self-contained presenter deck.
function createVenueAudio(deck, music) {
  music.loop = true;
  let enabled = false;
  let previousSlide = null;
  let settings = { active: false, qr: false, bgm: 0.18, video: 0.65, schoolTrack: 0 };
  let blocked = false;

  function soundtrackFor(slide) {
    const number = Number.parseInt(slide.getAttribute('aria-label'), 10);
    if (number === 22 || number === 23) return null;
    const index = number === 8 ? settings.schoolTrack : number === 34 ? 5 : 0;
    return slide.querySelectorAll('video')[index];
  }

  function updateMusic() {
    const slide = deck.querySelector('section.on');
    if (!slide) return;
    const track = soundtrackFor(slide);
    const hasSoundtrack = track && !track.muted && track.volume > 0;
    music.volume = settings.bgm;
    if (enabled && settings.active && !settings.qr && settings.bgm > 0 && !hasSoundtrack) {
      if (music.paused) music.play().catch(() => {});
    } else {
      music.pause();
    }
  }

  deck.addEventListener('volumechange', event => {
    const video = event.target;
    if (video.tagName !== 'VIDEO') return;
    const slide = video.closest('section.on');
    if (!slide) return;
    if (!video.muted && video !== soundtrackFor(slide)) video.muted = true;
    updateMusic();
  }, true);

  function update(next = settings) {
    settings = next;
    const slide = deck.querySelector('section.on');
    if (!slide) return;
    const track = soundtrackFor(slide);
    const videos = [...slide.querySelectorAll('video')];
    const audible = enabled && settings.active && !settings.qr;
    const changed = slide !== previousSlide;
    if (changed) {
      previousSlide?.querySelectorAll('video').forEach(video => { video.muted = true; });
      previousSlide = slide;
    }
    videos.forEach(video => {
      video.loop = true;
      const wasMuted = video.muted;
      const unmute = audible && settings.video > 0 && video === track;
      video.volume = settings.video;
      video.muted = !unmute;
      if (unmute && (changed || wasMuted || blocked)) {
        blocked = false;
        video.play().catch(error => {
          if (error.name !== 'NotAllowedError' || !slide.classList.contains('on')) return;
          blocked = true;
          video.muted = true;
          video.play().catch(() => {});
        });
      }
    });
    updateMusic();
  }

  function enable() {
    if (!enabled) {
      enabled = true;
      // Prime this element during a real gesture, even if the talk is still waiting.
      music.volume = 0;
      music.play().catch(() => {});
    }
    update();
  }
  return { update, enable };
}
