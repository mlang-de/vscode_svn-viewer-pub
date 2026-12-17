// Landing page: download links and highlighting of the visitor's operating system.
(function () {
  'use strict';

  // Repository that holds the GitHub Releases. The publish workflow replaces this attribute
  // with the public release repository (repository variable PUBLIC_REPO).
  const REPO = document.documentElement.dataset.releaseRepo;
  const ASSET = 'revscope-svn.vsix';
  // Stable link: GitHub redirects it to the asset of the newest release.
  const DOWNLOAD_URL = `https://github.com/${REPO}/releases/latest/download/${ASSET}`;

  const OS_NAMES = { windows: 'Windows', mac: 'macOS', linux: 'Linux' };

  function detectOs() {
    const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    const ua = navigator.userAgent || '';
    const text = `${platform} ${ua}`.toLowerCase();
    if (text.includes('win')) return 'windows';
    if (text.includes('mac') || text.includes('darwin')) return 'mac';
    if (text.includes('linux') || text.includes('x11') || text.includes('cros')) return 'linux';
    return null;
  }

  for (const link of document.querySelectorAll('[data-repo-link]')) {
    link.href = `https://github.com/${REPO}`;
  }
  for (const link of document.querySelectorAll('[data-releases-link]')) {
    link.href = `https://github.com/${REPO}/releases`;
  }
  for (const link of document.querySelectorAll('[data-download]')) {
    link.href = DOWNLOAD_URL;
    link.setAttribute('download', ASSET);
  }

  const os = detectOs();
  if (os) {
    const card = document.querySelector(`.os-card[data-os="${os}"]`);
    if (card) {
      card.classList.add('is-current');
      // Show the visitor's system first.
      card.parentElement.prepend(card);
    }
    const heroDownload = document.getElementById('hero-download');
    if (heroDownload) heroDownload.textContent = `Download for ${OS_NAMES[os]}`;
  }

  // Show the version of the latest release next to the hero button. Optional: the API is
  // rate limited and only answers for public repositories, so failures are ignored.
  const hint = document.getElementById('hero-hint');
  if (hint) fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((response) => (response.ok ? response.json() : null))
    .then((release) => {
      if (!release || !release.tag_name) return;
      hint.textContent = `Version ${release.tag_name.replace(/^v/, '')} · `;
      const notes = document.createElement('a');
      notes.href = release.html_url;
      notes.textContent = 'Release notes';
      hint.appendChild(notes);
    })
    .catch(() => {});

  // Click on a command copies it.
  for (const code of document.querySelectorAll('code.copy')) {
    code.title = 'Click to copy';
    code.addEventListener('click', () => {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(code.textContent).then(() => {
        code.classList.add('copied');
        setTimeout(() => code.classList.remove('copied'), 1200);
      });
    });
  }

  // A screenshot opens in full size, in the variant (light or dark) that is shown.
  for (const link of document.querySelectorAll('a[data-shot]')) {
    link.addEventListener('click', () => {
      const img = link.querySelector('img');
      if (img && img.currentSrc) link.href = img.currentSrc;
    });
  }
})();
