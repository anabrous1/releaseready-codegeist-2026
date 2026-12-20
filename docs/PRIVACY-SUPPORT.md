# ReleaseReady — Privacy Policy & Support

ReleaseReady is an Atlassian Forge app (Rovo agent + MCP tools) built for
Atlassian Codegeist 2026. It answers "is this version safe to ship?" by
reading Jira and Confluence data on the site where it is installed.

## Privacy

- ReleaseReady stores **no personal data** and uses **no Forge storage**.
  It reads Jira issues, dev status, incidents, and Confluence pages
  through Atlassian REST APIs as the requesting user (`asUser`), computes
  a release-readiness verdict in memory, and returns it in the
  conversation. Nothing is sent to any third-party server.
- Writes happen only after explicit human confirmation in chat:
  a Confluence release-notes draft and Jira checklist tasks, created on
  the same site, visible under the confirming user's permissions.
- Because nothing is stored, there is no data to export or delete.
  Uninstalling the app ends all access.

## Support

- Contact: adjiginting1@gmail.com
- Please include your site URL, the project key and version you asked
  about, and the verdict receipt id (RR-xxxxxxxx) shown on the card.
