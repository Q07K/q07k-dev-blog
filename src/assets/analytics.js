(() => {
  const { site, id } = document.currentScript.dataset;
  const page = new URL(location.href);
  // Skip the entire OAuth return visit, even if giscus later rewrites its URL.
  if (!page.href.startsWith(site) || page.searchParams.has("giscus")) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("set", { allow_google_signals: false, allow_ad_personalization_signals: false });
  gtag("js", new Date());
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtm.js?id=" + id;
  document.head.append(tag);

  const article = document.querySelector("article .prose");
  if (!article) return;
  article.addEventListener("copy", () => {
    const selection = window.getSelection();
    if (selection?.isCollapsed || !selection?.rangeCount) return;
    const range = selection.getRangeAt(0);
    if ([...article.querySelectorAll("code")].some(code => range.intersectsNode(code))) {
      gtag("event", "code_copy");
    }
  });
  article.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    const target = new URL(link.href);
    if (target.href.startsWith(site + "posts/") && target.pathname !== page.pathname) {
      gtag("event", "related_post_click", { post_path: target.pathname });
    }
  });
})();
