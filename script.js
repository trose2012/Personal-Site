let currentFetchController = null;

// Helper to load and initialize the navbar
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

// Helper to load the footer
async function loadFooter() {
  try {
    const response = await fetch('footer.html');
    const data = await response.text();
    const footerPlaceholder = document.getElementById('footer-placeholder');
    
    if (footerPlaceholder) {
      footerPlaceholder.innerHTML = data;
    }
  } catch (error) {
    console.error('Error loading footer:', error);
  }
}

// Attach click listeners to navigation links
function attachNavListeners() {
  const links = document.querySelectorAll('.rows a, .rows-highlighted a');
  links.forEach(link => {
    link.removeEventListener('click', handleNavigation);
    link.addEventListener('click', handleNavigation);
  });
}

// Navigation handler for dynamic page transitions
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

    // Replace body content
    document.body.innerHTML = newDoc.body.innerHTML;
    history.pushState(null, '', targetUrl);

    // Re-initialize dynamic elements wiped out by replacing innerHTML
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

// Initial load
loadNavbar();
loadFooter();

// Corrected async button alert function with clipboard API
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



  fetch(`https://api.github.com/repos/${owner}/${repo}/commits/${branch}`)
    .then(response => {
      if (!response.ok) throw new Error("Network response was not ok");
      return response.json();
    })
    .then(data => {
      const link = document.getElementById("commit-link");
      link.textContent = data[0].sha.slice(0, 7);
      link.href = data[0].html_url;
    })
    .catch(() => {
      const link = document.getElementById("commit-link");
      link.textContent = "view on GitHub";
      link.href = `https://github.com/${owner}/${repo}/commits/${branch}`;
    });