# DrawMaster Installation & Deployment Guide

This guide explains how to publish DrawMaster with GitHub Pages and install it on an iPad (or iPhone) as a Progressive Web App (PWA).

> **Current project status:** DrawMaster is a functional starter prototype/MVP, not a production release. It currently includes six starter lessons. Review [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) and [README.md](README.md) for scope, privacy notes, and known limitations.

## 1. What you need

- A GitHub account with access to `drkvvk2015/DrawMaster`.
- The repository's default branch, `main`.
- An iPad or iPhone with a current version of iPadOS/iOS.
- Safari on the Apple device.
- An internet connection for the first deployment and first app load.

DrawMaster is a static HTML/CSS/JavaScript PWA. **No Jekyll, Ruby, Node build, package installation, or compilation step is required** to publish this repository.

## 2. Confirm the deployment workflow is in the repository

The deployment workflow is:

`.github/workflows/static.yml`

It is configured to:
- Run automatically when code is pushed to `main`.
- Support manual runs through the GitHub Actions tab.
- Upload the repository's static site files as a Pages artifact.
- Deploy the artifact to GitHub Pages.

The workflow uses GitHub's Pages actions and the required `contents: read`, `pages: write`, and `id-token: write` permissions.

## 3. Enable GitHub Pages

1. Open the repository: [github.com/drkvvk2015/DrawMaster](https://github.com/drkvvk2015/DrawMaster).
2. Select **Settings**.
3. In the left sidebar, open **Pages** (under **Code and automation**).
4. Find **Build and deployment**.
5. Set **Source** to **GitHub Actions**.
6. Do not select **Deploy from a branch** for this workflow.
7. Save if GitHub presents a Save button.

If GitHub Pages is already configured to use GitHub Actions, leave that setting in place.

## 4. Run and verify deployment

### Automatic deployment

1. Commit or push a change to the `main` branch.
2. Open the repository's **Actions** tab.
3. Select **Deploy DrawMaster to GitHub Pages**.
4. Open the latest workflow run.
5. Wait for the `deploy` job to finish with a green check mark.
6. If it fails, open the failed step and read the error before retrying.

### Manual deployment

1. Open **Actions** in the repository.
2. Select **Deploy DrawMaster to GitHub Pages**.
3. Select **Run workflow**.
4. Choose branch `main`.
5. Select **Run workflow** again.
6. Wait for the run to complete successfully.

### Published address

The expected project address is:

[https://drkvvk2015.github.io/DrawMaster/](https://drkvvk2015.github.io/DrawMaster/)

Open the address only after a successful deployment. The first publication can take a short time to become available.

## 5. Install DrawMaster on an iPad

Use **Safari** for installation.

1. Connect the iPad to the internet.
2. Open Safari.
3. Visit [https://drkvvk2015.github.io/DrawMaster/](https://drkvvk2015.github.io/DrawMaster/).
4. Wait for the DrawMaster home screen to finish loading.
5. Tap Safari's **Share** button (the square with the upward arrow).
6. Scroll the share sheet and select **Add to Home Screen**. If the option is not visible, scroll further or use **Edit Actions** if offered.
7. Check the displayed name is **DrawMaster**.
8. Tap **Add**.
9. Return to the iPad Home Screen and tap the new DrawMaster icon.

The installed PWA opens in its own app-style window. It is still a website/PWA, not a native App Store application. The page includes iOS Home Screen metadata and uses the repository's SVG icon; confirm the displayed icon on the target iPad after adding it.

## 6. First launch and offline use

1. Open DrawMaster while the iPad is online.
2. Keep it open until the page has fully loaded. This allows the service worker to install and cache the app shell.
3. Navigate through the home screen and a lesson once while online.
4. Close the app-style window.
5. Temporarily turn off Wi-Fi or enable Airplane Mode.
6. Open DrawMaster again and check that the cached app shell loads.

**Offline limitations:**
- The service worker caches the application shell and listed local assets. Offline behaviour should be tested on the target device.
- Browser-local drawings and progress use local browser storage. They are device/browser-specific and are not synchronised to a cloud account.
- Clearing Safari website data, removing browser data, or using a different browser/profile can remove or separate locally stored progress.
- Reconnect to the internet before expecting a newly deployed version to download.

## 7. Use Camera Studio on iPad

1. Open DrawMaster.
2. Select **Open Camera Studio**.
3. Tap **Start camera**.
4. When Safari asks for permission, choose **Allow**.
5. Place the iPad above a flat, well-lit sheet of paper.
6. Select **Select paper corners** and tap the four visible paper corners in clockwise order.
7. Adjust **Reference opacity** as needed.
8. If the paper or iPad moves, realign the four corners.

Camera access requires a secure HTTPS origin and browser permission. The GitHub Pages URL is HTTPS.

If the camera does not start:
- Confirm Safari has permission to use the camera for the DrawMaster website.
- Check iPad **Settings → Privacy & Security → Camera** and Safari/site website settings where available.
- Close other apps that may be using the camera, reload the site, and grant permission again.
- Test the website in Safari rather than an embedded browser inside another app.

**Camera feature limitation:** the current prototype uses manually selected corners and a simple 2D bounding-box approximation. It does not provide automatic paper-edge detection, perspective homography, continuous tracking, or ARKit-based augmented reality. Photo capture currently saves the camera frame rather than a composited tracing overlay.

## 8. Drawing with touch or Apple Pencil

1. Open a lesson.
2. Follow the displayed step-by-step guide.
3. Draw in **Your practice canvas** using a finger, mouse, or compatible stylus/Apple Pencil.
4. Use Pen, Eraser, Undo, Clear, Ink, and Size controls as needed.
5. Use **Check my step** to run the prototype's local activity check.

The current check confirms drawing activity only; it is not AI-based or semantic assessment of drawing quality.

## 9. Updating DrawMaster after installation

1. Make and commit changes to the repository's `main` branch.
2. Wait for the GitHub Actions deployment to complete successfully.
3. Connect the iPad to the internet.
4. Close and reopen DrawMaster, then reload the page if necessary.
5. If an older cached version continues to appear, open the site in Safari while online and reload. If needed, remove the Home Screen web app and add it again after confirming the latest website is available.

The service worker cache is versioned in `sw.js`. Page navigation checks the network first and falls back to the cached app when offline; static assets use the cache when available. When changing cached assets or cache behaviour, update the cache name and test both upgrade and offline flows on a real iPad.

## 10. Troubleshooting

| Problem | What to check |
|---|---|
| Pages URL shows 404 | Confirm Pages source is **GitHub Actions** and the latest workflow run succeeded. |
| Workflow does not start | Confirm the workflow file is at `.github/workflows/static.yml` on `main`; check the Actions tab and repository Actions permissions. |
| Workflow fails at deployment | Check the failed step. Confirm Pages is enabled and the workflow has the Pages permissions shown in the YAML. |
| Site loads without styling | Check that local asset paths are relative (for example, `./styles.css`) and that the deployment artifact contains the root files. |
| Add to Home Screen is missing | Open the site directly in Safari, not an in-app browser; inspect the Share sheet actions. |
| Camera permission is denied | Use the HTTPS Pages URL and review Safari camera/site permissions in iPad settings. |
| App does not work offline | First load it fully while online; verify the service worker has had time to install; then close and reopen the app. |
| Old version remains visible | Reopen Safari online and reload after the Actions deployment succeeds; if necessary, remove and reinstall the Home Screen web app. |
| Progress is missing on another device | Local progress is not cloud-synchronised. It remains in the browser storage on the original device/profile. |

## 11. Privacy and production-readiness notes

- The current prototype does not require an account.
- Drawings, progress, and teacher assignments are stored locally in browser storage.
- The camera is accessed through browser permission; the current prototype does not upload camera images to a server.
- Do not enter children's identifying information into this prototype.
- Before use with real learners or a school, complete appropriate consent, child-safety, privacy, security, accessibility, backup, and data-retention reviews.
- Real-device QA on supported iPad/iPadOS versions is still required.
- GitHub Pages hosting makes the site publicly accessible unless the repository/site configuration provides an eligible access restriction. Do not publish confidential or patient information.

## 12. Quick links

- [DrawMaster repository](https://github.com/drkvvk2015/DrawMaster)
- [GitHub Actions deployments](https://github.com/drkvvk2015/DrawMaster/actions)
- [GitHub Pages settings](https://github.com/drkvvk2015/DrawMaster/settings/pages)
- [Published DrawMaster site](https://drkvvk2015.github.io/DrawMaster/)
- [Project README](README.md)
- [Implementation status and limitations](IMPLEMENTATION_STATUS.md)
