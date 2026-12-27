# Production deployment

The temporary public URL is `http://169.58.20.118:13004`. This stack uses its own Compose project, PostgreSQL volume, and Nginx container; it does not change the host Nginx configuration. Port 13004 must be allowed through the server's firewall. The IP-only site uses HTTP, so the ingress blocks `/admin`, `/backend/auth`, and `/backend/admin`. The contact form is also transmitted over HTTP. Add a domain and HTTPS before allowing admin access or submitting sensitive information.

## Initial server setup

Run the following as the existing `deploy` user. The first command deliberately fails if the directory already exists; inspect it before proceeding in that case.

```bash
sudo mkdir /opt/arsema-portfolio && sudo chown "$(id -u):$(id -g)" /opt/arsema-portfolio
umask 077
read -r -p 'Admin email: ' admin_email
read -r -p 'SMTP account email: ' smtp_user
read -r -p 'Contact inbox email: ' contact_inbox
read -r -s -p 'SMTP app password (no spaces): ' smtp_password; echo
db_password=$(openssl rand -hex 32)
admin_password=$(openssl rand -hex 24)
revalidate_secret=$(openssl rand -hex 32)
ip_hash_salt=$(openssl rand -hex 32)
cat > /opt/arsema-portfolio/.env <<EOF
POSTGRES_USER=arsema
POSTGRES_PASSWORD=$db_password
POSTGRES_DB=arsema_portfolio
DATABASE_URL=postgresql://arsema:$db_password@postgres:5432/arsema_portfolio?schema=public
SITE_URL=http://169.58.20.118:13004
WEB_PORT=13004
ADMIN_EMAIL=$admin_email
ADMIN_PASSWORD=$admin_password
SMTP_USER=$smtp_user
SMTP_APP_PASSWORD=$smtp_password
CONTACT_INBOX=$contact_inbox
GITHUB_USERNAME=ArsemaYemiru
GITHUB_TOKEN=
REVALIDATE_SECRET=$revalidate_secret
IP_HASH_SALT=$ip_hash_salt
EOF
chmod 600 /opt/arsema-portfolio/.env
unset db_password admin_password revalidate_secret ip_hash_salt smtp_password
```

The API requires working SMTP credentials in production. The default SMTP settings use Gmail port 465; use a Gmail app password, or add `SMTP_HOST` and `SMTP_PORT` for another provider. The generated admin password is in the server's `.env`; keep it private. Changing `ADMIN_PASSWORD` later does not change an existing account's password.

## GitHub Actions access

Create a dedicated key on the server and authorize its public half for the existing `deploy` account:

```bash
test ! -e ~/.ssh/arsema_actions && ssh-keygen -t ed25519 -N '' -f ~/.ssh/arsema_actions -C arsema-actions
cat ~/.ssh/arsema_actions.pub >> ~/.ssh/authorized_keys
chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys
```

In the GitHub repository settings, add these Actions secrets. Do not paste the private key or `.env` into chat:

- `DEPLOY_SSH_USER`: `deploy`.
- `DEPLOY_SSH_PRIVATE_KEY`: output of `cat ~/.ssh/arsema_actions` (the entire private key). Once saved in GitHub, remove this private key from the server with `rm ~/.ssh/arsema_actions`; the public key remains authorized.
- `DEPLOY_SSH_KNOWN_HOSTS`: output of `awk '{print "169.58.20.118 " $1 " " $2}' /etc/ssh/ssh_host_ed25519_key.pub` on the server. This pins the server's host key rather than trusting a network scan.

Add the repository Actions variable `SITE_URL` with the exact value `http://169.58.20.118:13004`. The server `.env` must match it. Make sure the repository allows Actions to write packages, the `deploy` user can run Docker, and the GitHub environment named `production` is configured if it requires approvals. The workflow authenticates to GHCR with the workflow token to pull the images.

Commit and push these deployment files to `main` after setting the secrets. Each push to `main` runs checks, builds three commit-tagged images, applies Prisma migrations, and starts the stack. The workflow may also be run manually from the Actions tab. Check the Actions logs and then visit the IP URL. Failed migrations stop deployment; restoring an older application image does not undo database migrations, so back up the persistent database before schema changes.

When the domain is ready, add HTTPS through the existing reverse proxy without changing its other virtual hosts, update `SITE_URL` in both GitHub and the server `.env`, and replace the temporary ingress rules only after TLS is verified. Rebuild and redeploy because Next.js reads the public URL and API rewrite target at build time.
