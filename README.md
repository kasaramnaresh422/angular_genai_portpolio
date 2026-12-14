# Angular + GenAI Developer Portfolio

A responsive, single-page portfolio built with Angular standalone components, TypeScript and custom CSS.

## Requirements
- Node.js LTS (recommended: Node 20 or 22)
- npm
- .NET 8 SDK
- Git

## Run locally
```bash
npm install
npm start
```
Open http://localhost:4200

## Admin portal
The Angular `Portal` section uses an ASP.NET Core Identity API. Anyone can register a standard `User` account and sign in; administrator account-management features remain restricted to `Admin` accounts. Admins can create `Admin`, `Manager`, and `User` accounts.

Configure the first administrator with .NET User Secrets from the project root (choose a unique, strong password):
```powershell
$env:PATH = "$env:USERPROFILE\.dotnet;$env:PATH"
dotnet user-secrets set --project server\Portal.Api\Portal.Api.csproj "BootstrapAdmin:Username" "kasaramnaresh"
dotnet user-secrets set --project server\Portal.Api\Portal.Api.csproj "BootstrapAdmin:Password" "<YOUR-STRONG-PASSWORD>"
```

Run the API and Angular app in separate terminals:
```powershell
dotnet run --project server\Portal.Api\Portal.Api.csproj -- --urls http://localhost:5264
```
```powershell
npm start
```
The Angular dev server proxies `/api` requests to `http://localhost:5264`. The local SQLite database is created under `server\Portal.Api`; it is not checked in.

Passwords are hashed with ASP.NET Core Identity, must be at least 12 characters with uppercase, lowercase, a number, and a symbol. Sign-in attempts are locked out and rate limited, and public registrations are rate limited. The API uses an HttpOnly authentication cookie and antiforgery tokens. For deployment, use HTTPS, protect bootstrap credentials with a production secret store, and host the UI and API behind a same-origin HTTPS endpoint. The included SQLite setup is for local development.

## Build for production
```bash
npm run build
```
The production output is generated under `dist/portfolio/browser`.

## Personalize before publishing
Open `src/app/app.component.ts` and update:
- `profile.name`
- `profile.email`
- `profile.phone`
- `profile.linkedin`
- `profile.github`
- `profile.resumePath` if you use another resume filename
- `experience` with your accurate employment dates, role and responsibilities
- `projects` with verified project details and repository links, when available

The current résumé download is `public/assets/Naresh_Kasaram_Resume.pdf`.

Project descriptions are based on the supplied résumé. The AI Assistant with RAG is an in-progress practice project; the card visuals are illustrative previews, not production screenshots. Keep client work descriptions accurate and do not upload confidential employer code, screenshots or customer data.

## Deploy the Angular frontend to Cloudflare

The static Angular frontend deploys to Cloudflare Workers with static assets. The ASP.NET Core account portal API is not included in this frontend deployment; portal API requests return a clear `503` until the API is hosted.

1. Install dependencies with `npm install`.
2. Authenticate Wrangler with `npx wrangler login`.
3. Build and deploy with `npm run deploy:cloudflare`.

The deployment uses `wrangler.jsonc` and publishes `dist/portfolio/browser`. Cloudflare will provide a `*.workers.dev` URL. Hosting the account portal requires a separate deployment of the ASP.NET Core API and its persistent database.

## Git commands
```bash
git init
git add .
git commit -m "Create Angular portfolio"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/angular-genai-portfolio.git
git push -u origin main
```

## Before sharing with recruiters
- Replace every placeholder and sample link.
- Add your real PDF resume.
- Test all navigation and contact links.
- Check mobile layout.
- Verify project descriptions, dates and claims.
- Keep secrets and API keys out of frontend source code.
