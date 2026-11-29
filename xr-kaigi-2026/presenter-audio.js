// One audio element in the window where the speaker presses Start. The projection
// sends its media clock so pausing, seeking and looping also control the venue sound.
function createPresenterAudio(player, feedback) {
  const music = player.getAttribute('src');
  let source = music;
  let musicPosition = 0;
  let desiredTime = 0;
  let wantsPlayback = false;
  let starting = null;
  let armed = false;

  function seek() {
    if (player.readyState < 1 || !Number.isFinite(desiredTime) ||
        Math.abs(player.currentTime - desiredTime) < 0.4) return;
    player.currentTime = desiredTime;
  }
  player.addEventListener('loadedmetadata', seek);
  player.addEventListener('error', () => {
    if (wantsPlayback) feedback.textContent = '会場音声を読み込めませんでした。接続または選択した動画を確認してください。';
  });
  function play() {
    if (!armed || !wantsPlayback || !player.paused || starting) return;
    const attempted = source;
    const promise = player.play();
    starting = promise;
    promise.then(() => {
      if (source === attempted) feedback.textContent = '';
    }).catch(error => {
      if (error.name !== 'AbortError' && source === attempted && wantsPlayback)
        feedback.textContent = '会場音声を再生できません。発表者タブの音声権限と出力先を確認してください。';
    }).finally(() => { if (starting === promise) starting = null; });
  }
  function stop() {
    if (source === music) musicPosition = player.currentTime;
    wantsPlayback = false;
    starting = null;
    player.pause();
  }
  function output(url, volume, playing, time, rate = 1) {
    if (!url || !volume) { stop(); return; }
    const changed = url !== source;
    desiredTime = time ?? (changed ? musicPosition : player.currentTime);
    if (changed) {
      stop();
      starting = null;
      source = url;
      player.src = url;
    }
    player.loop = true;
    player.volume = volume;
    player.playbackRate = rate;
    wantsPlayback = playing;
    if (time !== null || changed) seek();
    if (playing) play();
    else { starting = null; player.pause(); }
  }
  return {
    arm() {
      // Called synchronously from the actual form submission, before network work.
      armed = true;
      player.volume = 0;
      const prime = player.play();
      prime.then(() => { if (!wantsPlayback) player.pause(); }).catch(() => {});
    },
    music(volume) { output(music, volume, true, null); },
    film(url, volume, sample) { output(url, volume, sample.playing, sample.time, sample.rate); },
    stop
  };
}
