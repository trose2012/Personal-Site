let currentFetchController = null;

async function loadNavbar() {
  try {
    const response = await fetch('navbar.html');
    const data = await response.text();
    const navPlaceholder = document.getElementById('nav-placeholder');
    
    if (!navPlaceholder) return;
    navPlaceholder.innerHTML = data;

    let currentPath = window.location.pathname;
    if (currentPath === '/' || currentPath === '') {
      currentPath = '/index.html';
    }

    const navLinks = document.querySelectorAll('.elements a');
    navLinks.forEach(link => {
      let linkPath = link.pathname;
      if (linkPath === '/' || linkPath === '') {
        linkPath = '/index.html';
      }

      if (currentPath === linkPath) {
        link.parentElement.classList.add('rows-highlighted');
        link.parentElement.classList.remove('rows');
      } else {
        link.parentElement.classList.add('rows');
        link.parentElement.classList.remove('rows-highlighted');
      }
    });

    attachNavListeners();
  } catch (error) {
    console.error('Error loading navbar:', error);
  }
}

async function loadFooter() {
  try {
    const response = await fetch('footer.html');
    const data = await response.text();
    const footerPlaceholder = document.getElementById('footer-placeholder');

    if (footerPlaceholder) {
      footerPlaceholder.innerHTML = data;
      loadCommitInfo();
    }
  } catch (error) {
    console.error('Error loading footer:', error);
  }
}

function attachNavListeners() {
  const links = document.querySelectorAll('.rows a, .rows-highlighted a');
  links.forEach(link => {
    link.removeEventListener('click', handleNavigation);
    link.addEventListener('click', handleNavigation);
  });
}

async function handleNavigation(e) {
  e.preventDefault();
  const targetUrl = e.currentTarget.getAttribute('href');

  if (currentFetchController) {
    currentFetchController.abort();
  }

  currentFetchController = new AbortController();
  const { signal } = currentFetchController;

  try {
    document.body.style.opacity = '0';

    const response = await fetch(targetUrl, { signal });
    const htmlText = await response.text();

    const parser = new DOMParser();
    const newDoc = parser.parseFromString(htmlText, 'text/html');

    document.body.innerHTML = newDoc.body.innerHTML;
    history.pushState(null, '', targetUrl);

    await Promise.all([loadNavbar(), loadFooter()]);

    document.body.style.opacity = '1';
  } catch (error) {
    if (error.name !== 'AbortError') {
      console.error('Page load failed:', error);
      document.body.style.opacity = '1';
    }
  } finally {
    currentFetchController = null;
  }
}

loadNavbar();
loadFooter();

async function mybuttonalert() {
  try {
    await navigator.clipboard.writeText('http://chr0ma.com/assets/my-button.gif');
  } catch (err) {
    console.error('Failed to copy text: ', err);
  }
}

  const owner = "trose2012";
  const repo = "Personal-Site";
  const branch = "Main";

function loadCommitInfo() {
  Promise.all([
    fetch(`https://api.github.com/repos/${owner}/${repo}/commits/${branch}`).then(r => r.json()),
    fetch(`https://api.github.com/repos/${owner}/${repo}/releases/latest`).then(r => r.json())
  ])
  .then(([commit, release]) => {
    const link = document.getElementById("commit-link");
    const version = release.tag_name || "";
    link.textContent = `chr0ma.com ${version} (${commit.sha.slice(0, 7)})`;
    link.href = commit.html_url;
  })
  .catch(() => {
    const link = document.getElementById("commit-link");
    if (link) {
      link.textContent = "chr0ma.com";
      link.href = `https://github.com/${owner}/${repo}`;
    }
  });
}