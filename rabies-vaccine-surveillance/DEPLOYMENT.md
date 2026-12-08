# GitHub Pages deployment

Workflow: `.github/workflows/rabies-pages.yml`

The workflow uses `actions/configure-pages@v5` with `enablement: true` to request GitHub Pages enablement, then publishes only this folder as the Pages artifact.

Deployment URL is provided by the GitHub Actions deployment job after a successful run. Do not treat a guessed Pages URL as live before the deployment reports success.

Google Apps Script remains a separate deployment step: copy `gas/Code.gs` into the linked spreadsheet's Apps Script project, run `setupRabiesSurveillance`, deploy as Web App, and configure the resulting `/exec` URL in the app.
