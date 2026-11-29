// This player is only loaded by the venue display and the self-contained presenter deck.
function createVenueAudio(deck, music) {
  music.loop = true;
  let enabled = false;
  let previousSlide = null;
  let settings = { active: false, qr: false, bgm: 0.18, video: 0.65, schoolTrack: 0 };
  let blocked = false;

  function update(next = settings) {
    settings = next;
    const slide = deck.querySelector('section.on');
    if (!slide) return;
    const number = Number.parseInt(slide.getAttribute('aria-label'), 10);
    const videos = [...slide.querySelectorAll('video')];
    const audible = enabled && settings.active && !settings.qr;
    const changed = slide !== previousSlide;
    if (changed) {
      previousSlide?.querySelectorAll('video').forEach(video => { video.muted = true; });
      previousSlide = slide;
    }
    // Make room for the clip, including the intentional silence on slides 22 and 23.
    music.volume = settings.bgm;
    if (audible && settings.bgm > 0 && !videos.length && number !== 22 && number !== 23) {
      if (music.paused) music.play().catch(() => {});
    } else {
      music.pause();
    }
    videos.forEach((video, index) => {
      video.loop = true;
      const wasMuted = video.muted;
      const unmute = audible && settings.video > 0 && number !== 22 && number !== 23 &&
        (number !== 8 || index === settings.schoolTrack);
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
