# Security audit

Date: 2026-08-27

## Scope

This audit reviewed the repository for hardcoded credentials, injection,
unvalidated input, vulnerable dependencies, permissive CORS, debug endpoints,
and missing authentication checks. The repository is primarily a collection of
static educational examples, so authentication and server configuration are
not applicable to most of its contents.

No confirmed critical vulnerabilities were found. The highest-severity
findings were hardcoded third-party API credentials; both were removed from the
current tree.

## Findings

### High: third-party API credentials committed to the repository

Affected files:

- `javascript/apis/third-party-apis/nytimes/index.html`
- `javascript/apis/third-party-apis/mapquest/index.html`

Both files contained non-placeholder API keys. Publicly committed keys can be
copied and used to consume quota or incur charges, depending on their provider
permissions and restrictions.

Remediation:

- Replaced both credentials with the placeholders used by the corresponding
  starter examples.
- The exposed credentials remain in Git history. Their owners must revoke or
  rotate them and apply provider-side API and referrer restrictions. A source
  change cannot invalidate an already exposed credential.

### Medium: legacy jQuery versions with known XSS vulnerabilities

Affected files:

- `css/styling-text/typesetting-a-homepage-finished/original-font-files/webfontkit-20160419-074110/josefinslab-bold-demo.html`
- `css/styling-text/typesetting-a-homepage-finished/original-font-files/Lovato Light-Webfont/Webfonts/lovato_light_macroman/Lovato-Light-demo.html`
- `css/styling-text/web-fonts/fonts/cicle_fina-demo.html`
- `css/styling-text/web-fonts/fonts/zantroke-demo.html`

These font specimen pages reference jQuery 1.4.4 or 1.7.2. Those versions are
affected by multiple XSS advisories, including
[CVE-2012-6708](https://github.com/advisories/GHSA-2pqj-h3vj-pqgw),
[CVE-2015-9251](https://github.com/advisories/GHSA-rmxg-73gg-4p98), and
[CVE-2020-11023](https://github.com/advisories/GHSA-jpcq-cgw6-v4j6).
Three references also use plaintext HTTP.

The pages contain static content and do not currently pass untrusted data into
the affected jQuery APIs, which reduces practical exploitability. This remains
open because the accompanying EasyTabs code is coupled to old jQuery behavior;
the safe follow-up is to replace it with dependency-free tab logic rather than
perform an untested major-version upgrade.

### Low: vulnerable legacy graphics and selector libraries

- `javascript/apis/drawing-graphics/threejs-cube/three.min.js` identifies as
  revision `85dev`.
- `javascript/apis/drawing-graphics/threejs-video-cube/scripts/three.min.js`
  identifies as revision `68`.
- `tools-testing/cross-browser-testing/html-css/MooTools-Core-1.6.0.js`
  identifies as MooTools 1.6.0.

Three.js versions before 0.125.0 are affected by the color-parsing denial of
service in
[CVE-2020-28496](https://github.com/advisories/GHSA-fq6p-x6j3-cmmq).
The reviewed demos only pass hardcoded color values, so the vulnerable parser
is not exposed to attacker-controlled input.

MooTools 1.6.0 is affected by the selector-parser denial of service in
[CVE-2021-32821](https://nvd.nist.gov/vuln/detail/CVE-2021-32821). It is used
by a static Selectivizr compatibility example whose selectors come from local
stylesheets rather than user input.

These dependencies should be removed or isolated if the examples are
modernized. They are not directly upgradeable without changing the historical
APIs being demonstrated.

### Low: NYTimes query parameters assembled from raw input

Affected file:

- `javascript/apis/third-party-apis/nytimes/index.html`

The search term was concatenated directly into the request query string, so a
user could inject additional API query parameters. This was not SQL injection
and did not cross an application authorization boundary.

Remediation:

- Constructed the query with `URLSearchParams`, which encodes parameter values.
- Changed the NYTimes image URL from HTTP to HTTPS.

### Informational: intentional executable-code and HTML playgrounds

Several educational examples pass text entered by the current user to `eval()`
or `innerHTML`, including the editable canvas, class inheritance, and editable
HTML exercises. These are self-contained code playgrounds: the input is not
loaded from a URL, another user, storage shared with another user, or a remote
service. They should not be copied into production applications, but no remote
attack path was identified in this repository.

## Categories with no confirmed finding

- **SQL injection:** No server-side SQL queries or database drivers were found.
- **Overly permissive CORS:** No application CORS policy or
  `Access-Control-Allow-Origin` configuration was found.
- **Exposed debug endpoints:** No debug, admin, actuator, or similar endpoint
  was found. The small Flask example does not enable debug mode.
- **Missing authentication checks:** No protected application routes,
  accounts, sessions, or authorization model were found. The examples are
  intentionally public and static.
- **Server-side input injection:** The PHP form example escapes output with
  `htmlspecialchars()`. The Flask example passes form values to Jinja templates,
  which autoescape HTML by default. Neither example uses the values in SQL,
  shell commands, file paths, or authorization decisions.

## Dependency audit limitations

The repository has no dependency manifest or lockfile, so package-manager
audits are not applicable. Retire.js 5.4.3 reported no findings in its static
scan; manual review identified the versioned CDN and vendored libraries listed
above.
