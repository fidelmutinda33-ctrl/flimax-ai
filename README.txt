FLIMAX AI — CLOUDFLARE PAGES PROJECT

Your original black-glass interface is in index.html.
The chat backend is in functions/api/chat.js.
wrangler.toml identifies this as a Cloudflare Pages project.

IMPORTANT:
The local archive preview at 127.0.0.1 cannot run Cloudflare Pages Functions.
A 404 in that preview is expected until the project is deployed to Cloudflare Pages.
Do not test the API from the archive viewer.

DEPLOYMENT:
1. Put index.html, wrangler.toml, and the functions folder in the same project root.
2. Deploy as a Cloudflare Pages project with Functions enabled (Git integration or Wrangler).
3. Set the Cloudflare Pages secret named OPENAI_API_KEY.
4. Redeploy after adding the secret.
5. Test the public https://your-project.pages.dev address.

WRANGLER CLI (from the project root):
  npx wrangler pages deploy . --project-name flimax-ai

If Cloudflare asks for a build output directory, use ".".
Keep the functions folder at the project root; do not put it inside the public assets folder.

The chat API route is /api/chat.
The image, speech, and transcription endpoints are separate features and still need their own server functions.
