// Downloads the Markdown version of a page (link with class "markdown-download"), or copies it
// to the clipboard (link with class "markdown-copy"), with absolute links. Its images and links to other pages are relative to the _markdown directory, so they
// would be lost once the file is saved on its own. Where the manual is served (docs site,
// device, local copy) is only known in the browser.
//
// The Markdown is loaded from <page>.md.js (written by markdown_output.py), as browsers do not
// let a page opened from disk (file://) fetch the .md file, but do let it load a script.

function markdown_with_absolute_links(text, base) {
  var in_code = false;
  return text.split('\n').map(function(line) {
    if (/^[\s>]*(```|~~~)/.test(line)) {
      in_code = !in_code;
      return line;
    }
    if (in_code) {
      return line;
    }
    // ](target) of links and images, unless it is an anchor on the page or already absolute
    return line.replace(/\]\(([^()\s#][^()\s]*)\)/g, function(match, target) {
      if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target)) {
        return match;
      }
      return '](' + new URL(target, base).href + ')';
    });
  }).join('\n');
}

function save_file(href, filename) {
  var link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

var markdown_download_pending = null;

function markdown_download_loaded(text) {
  if (markdown_download_pending) {
    markdown_download_pending(text);
  }
}

// Calls done with the Markdown of the link's page, with absolute links, or with null if it
// cannot be loaded.
function load_markdown(link, done) {
  var script = document.createElement('script');
  markdown_download_pending = function(text) {
    markdown_download_pending = null;
    done(markdown_with_absolute_links(text, link.href));
  };
  script.onload = function() {
    script.remove();
  };
  script.onerror = function() {
    markdown_download_pending = null;
    script.remove();
    done(null);
  };
  script.src = link.href + '.js';
  document.head.appendChild(script);
}

function copy_with_textarea(text) {
  var area = document.createElement('textarea');
  area.value = text;
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  var copied = document.execCommand('copy');
  document.body.removeChild(area);
  return copied ? Promise.resolve() : Promise.reject();
}

function copy_to_clipboard(text) {
  // navigator.clipboard only exists in secure contexts (not on a device served over http), and
  // may refuse, e.g. without permission
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(function() {
      return copy_with_textarea(text);
    });
  }
  return copy_with_textarea(text);
}

// Shows the result in the link's text for a moment
function show_result(link, text) {
  if (!link.dataset.label) {
    link.dataset.label = link.textContent;
  }
  link.textContent = text;
  clearTimeout(link.resultTimeout);
  link.resultTimeout = setTimeout(function() {
    link.textContent = link.dataset.label;
  }, 2000);
}

document.addEventListener('click', function(event) {
  var link = event.target.closest('a.markdown-download, a.markdown-copy');
  if (!link) {
    return;
  }
  event.preventDefault();
  if (link.classList.contains('markdown-copy')) {
    load_markdown(link, function(text) {
      var copied = text === null ? Promise.reject() : copy_to_clipboard(text);
      copied.then(function() {
        show_result(link, link.dataset.copied);
      }, function() {
        show_result(link, link.dataset.failed);
      });
    });
    return;
  }
  var filename = link.href.split('/').pop();
  load_markdown(link, function(text) {
    if (text === null) {
      // the file as it is
      save_file(link.href, filename);
      return;
    }
    var blob = new Blob([text], {type: 'text/markdown'});
    var url = URL.createObjectURL(blob);
    save_file(url, filename);
    setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
  });
});
