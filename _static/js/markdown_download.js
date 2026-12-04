// Downloads the Markdown version of a page (link with class "markdown-download") with absolute
// links. Its images and links to other pages are relative to the _markdown directory, so they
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

document.addEventListener('click', function(event) {
  var link = event.target.closest('a.markdown-download');
  if (!link) {
    return;
  }
  event.preventDefault();
  var filename = link.href.split('/').pop();
  var script = document.createElement('script');
  markdown_download_pending = function(text) {
    markdown_download_pending = null;
    var blob = new Blob([markdown_with_absolute_links(text, link.href)], {type: 'text/markdown'});
    var url = URL.createObjectURL(blob);
    save_file(url, filename);
    setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
  };
  script.onload = function() {
    script.remove();
  };
  script.onerror = function() {
    // the file as it is
    markdown_download_pending = null;
    script.remove();
    save_file(link.href, filename);
  };
  script.src = link.href + '.js';
  document.head.appendChild(script);
});
