// Deliberately conservative and curated rather than a full EasyList mirror:
// broad third-party lists need periodic network fetches to stay current and
// can be brittle (over-blocking breaks sites). This covers the highest-volume
// ad/tracking networks and can be extended over time.
export const TRACKER_HOSTNAMES: string[] = [
  // Google ads/analytics
  'doubleclick.net',
  'googlesyndication.com',
  'googleadservices.com',
  'google-analytics.com',
  'googletagmanager.com',
  'googletagservices.com',
  'adservice.google.com',
  'pagead2.googlesyndication.com',

  // Facebook/Meta
  'connect.facebook.net',
  'facebook.com/tr',
  'an.facebook.com',

  // Analytics / tracking
  'scorecardresearch.com',
  'quantserve.com',
  'hotjar.com',
  'mixpanel.com',
  'segment.io',
  'segment.com',
  'amplitude.com',
  'fullstory.com',
  'mouseflow.com',
  'crazyegg.com',
  'newrelic.com',
  'nr-data.net',

  // Ad networks
  'adnxs.com',
  'rubiconproject.com',
  'pubmatic.com',
  'openx.net',
  'criteo.com',
  'criteo.net',
  'taboola.com',
  'outbrain.com',
  'adroll.com',
  'moatads.com',
  'bluekai.com',
  'adsrvr.org',
  'demdex.net',
  'rlcdn.com',
  'yieldmo.com',
  'media.net',

  // Misc trackers
  'branch.io',
  'appsflyer.com',
  'amplitude.com',
  'sentry.io',
  'bugsnag.com'
];
