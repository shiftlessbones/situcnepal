# Deploy SITUC

The Next.js frontend and Django API deploy as separate services from this repository.

## 1. Push the repository

Review the staged frontend conversion and all new deployment files, then commit and push them:

```powershell
git status --short
git add .gitignore .python-version DEPLOYMENT.md build.sh requirements.txt manage.py package.json situc situc_backend situc_frontent
git status --short
git commit -m "Prepare SITUC for deployment" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
git push
```

Confirm `db.sqlite3`, `.env` files, and local media are not staged.

## 2. Create the Django backend on Render

1. Create a Render PostgreSQL database.
2. Create a Python web service from `shiftlessbones/situcnepal`, using the repository root.
3. Set the build command to `bash build.sh`.
4. Set the start command to `python -m gunicorn situc_backend.wsgi:application`.
5. Add these environment variables to the web service:

| Variable | Value |
| --- | --- |
| `DJANGO_DEBUG` | `False` |
| `DJANGO_SECRET_KEY` | Generate a new Django secret; keep it only in Render |
| `DATABASE_URL` | Render PostgreSQL's internal connection URL |
| `ALLOWED_HOSTS` | The backend hostname, without `https://` |
| `CSRF_TRUSTED_ORIGINS` | Your Vercel origin, including `https://` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

Render also supplies `RENDER_EXTERNAL_HOSTNAME`, which Django adds to `ALLOWED_HOSTS`.

The backend uses WhiteNoise for Django static files. Cloudinary stores uploaded images and PDFs. Email uses SMTP in production; configure `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, and `EMAIL_USE_TLS` if email sending is needed.

After the first deploy, create an admin account from the Render Shell:

```sh
python manage.py createsuperuser
```

The ignored local SQLite database and its uploaded files are not included in the deployment. Existing content must be migrated separately if you want it on the production database.

## 3. Deploy the frontend on Vercel

1. Import `shiftlessbones/situcnepal` as a Vercel project.
2. Set **Root Directory** to `situc_frontent`.
3. Add `DJANGO_BACKEND_URL` with the deployed Render service URL, for example `https://situc-api.onrender.com`.
4. Deploy. Vercel builds the Next.js app from `situc_frontent`; its rewrites send `/api` requests to Django.

Add your Vercel production origin to the Render `CSRF_TRUSTED_ORIGINS` variable. If you use a custom Vercel domain, include that origin as well.

## Generate a Django secret

Run locally and put the output directly into Render's `DJANGO_SECRET_KEY` setting. Do not commit it or paste it into chat.

```powershell
& .\myenv\Scripts\python.exe -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```
