module.exports = function googleTagManager() {
  return {
    name: 'google-tag-manager',
    injectHtmlTags() {
      return {
        headTags: `<!-- Google Tag Manager -->
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MH9HDMFZ"></script>
<script>window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());</script>
<!-- End Google Tag Manager -->`,
      };
    },
  };
};
