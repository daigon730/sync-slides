function installPresenterClips(doc, clips, projection = false) {
  if (!doc) return;
  for (const [slot, url] of clips) {
    const number = slot === '8b' ? 8 : slot;
    const privateFilm = number === 22 || number === 23;
    if (!privateFilm && !projection) continue;
    const slide = doc.querySelector('section[aria-label="' + number + '枚目"]');
    if (!slide) continue;
    let video = slide.querySelectorAll('video')[slot === '8b' ? 1 : 0];
    if (!privateFilm && !video) continue;
    if (!video) {
      const stage = doc.createElement('div');
      stage.className = 'video-stage';
      video = doc.createElement('video');
      video.style.cssText = 'left:5%;top:23%;width:61.5%;height:61.555556%;background:#102b33';
      video.defaultMuted = video.muted = true;
      video.playsInline = true;
      video.loop = true;
      video.preload = 'none';
      video.poster = slide.querySelector('image').getAttribute('href');
      video.setAttribute('aria-label', number + '枚目の生徒作品（無音）');
      video.addEventListener('error', () => { stage.hidden = true; });
      stage.append(video);
      slide.append(stage);
    }
    if (video.getAttribute('src') === url) continue;
    video.parentElement.hidden = false;
    video.src = url;
    if (slide.classList.contains('on')) video.play().catch(() => {});
  }
}
