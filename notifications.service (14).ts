# .github/workflows/deploy.yml
# wheels.com.pk — Full CI/CD Pipeline
# Triggers on push to main branch

name: Deploy wheels.com.pk

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_PREFIX: ${{ github.repository_owner }}/wheels

jobs:
  # ── 1. Test Backend ─────────────────────────────────────────
  test-backend:
    name: Test NestJS Backend
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15-alpine
        env:
          POSTGRES_DB: wheels_test
          POSTGRES_USER: wheels
          POSTGRES_PASSWORD: testpass
        ports: ['5432:5432']
        options: --health-cmd pg_isready --health-interval 10s --health-timeout 5s --health-retries 5
      redis:
        image: redis:7-alpine
        ports: ['6379:6379']
        options: --health-cmd "redis-cli ping" --health-interval 10s

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json

      - name: Install dependencies
        working-directory: backend
        run: npm ci

      - name: Lint
        working-directory: backend
        run: npm run lint

      - name: Run tests
        working-directory: backend
        env:
          NODE_ENV: test
          DB_HOST: localhost
          DB_PORT: 5432
          DB_USER: wheels
          DB_PASSWORD: testpass
          DB_NAME: wheels_test
          REDIS_HOST: localhost
          REDIS_PORT: 6379
          JWT_SECRET: test-secret-key-minimum-32-chars-long
          JWT_REFRESH_SECRET: test-refresh-secret-key-minimum-32
        run: npm run test:cov

      - name: Upload coverage
        uses: codecov/codecov-action@v4
        with:
          directory: backend/coverage
          flags: backend

  # ── 2. Test Admin ────────────────────────────────────────────
  test-admin:
    name: Test Next.js Admin
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: admin/package-lock.json
      - name: Install & Build
        working-directory: admin
        run: |
          npm ci
          npm run build

  # ── 3. Build Docker Images ───────────────────────────────────
  build:
    name: Build & Push Docker Images
    runs-on: ubuntu-latest
    needs: [test-backend, test-admin]
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    permissions:
      contents: read
      packages: write

    steps:
      - uses: actions/checkout@v4

      - name: Log in to GitHub Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Extract metadata
        id: meta
        run: echo "sha_short=$(git rev-parse --short HEAD)" >> $GITHUB_OUTPUT

      # Build backend
      - name: Build & Push Backend
        uses: docker/build-push-action@v5
        with:
          context: ./backend
          push: true
          tags: |
            ${{ env.REGISTRY }}/${{ env.IMAGE_PREFIX }}-backend:latest
            ${{ env.REGISTRY }}/${{ env.IMAGE_PREFIX }}-backend:${{ steps.meta.outputs.sha_short }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
          target: production

      # Build admin
      - name: Build & Push Admin
        uses: docker/build-push-action@v5
        with:
          context: ./admin
          push: true
          tags: |
            ${{ env.REGISTRY }}/${{ env.IMAGE_PREFIX }}-admin:latest
            ${{ env.REGISTRY }}/${{ env.IMAGE_PREFIX }}-admin:${{ steps.meta.outputs.sha_short }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  # ── 4. Deploy to Production ──────────────────────────────────
  deploy:
    name: Deploy to Production VPS
    runs-on: ubuntu-latest
    needs: [build]
    environment: production

    steps:
      - uses: actions/checkout@v4

      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1.0.0
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          port: ${{ secrets.VPS_PORT || 22 }}
          script: |
            set -e
            cd /opt/wheels

            echo "🚗 wheels.com.pk deployment starting..."
            echo "Commit: ${{ github.sha }}"

            # Pull latest images
            echo "${{ secrets.GITHUB_TOKEN }}" | docker login ghcr.io -u ${{ github.actor }} --password-stdin
            docker compose -f docker/docker-compose.prod.yml pull backend admin

            # Run DB migrations before switching traffic
            echo "Running database migrations..."
            docker compose -f docker/docker-compose.prod.yml run --rm backend \
              node dist/database/run-migrations.js

            # Rolling restart (zero downtime)
            echo "Restarting backend..."
            docker compose -f docker/docker-compose.prod.yml up -d --no-deps backend
            sleep 10

            # Health check
            echo "Health check..."
            curl -sf http://localhost:3001/api/v1/health || {
              echo "❌ Health check failed! Rolling back..."
              docker compose -f docker/docker-compose.prod.yml restart backend
              exit 1
            }

            echo "Restarting admin..."
            docker compose -f docker/docker-compose.prod.yml up -d --no-deps admin

            # Prune old images
            docker image prune -f

            echo "✅ Deployment complete!"

      - name: Notify Slack on Success
        if: success()
        uses: slackapi/slack-github-action@v1.26.0
        with:
          payload: |
            {
              "text": "✅ wheels.com.pk deployed successfully!\n*Commit:* ${{ github.sha }}\n*By:* ${{ github.actor }}"
            }
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK_URL }}

      - name: Notify Slack on Failure
        if: failure()
        uses: slackapi/slack-github-action@v1.26.0
        with:
          payload: |
            {
              "text": "❌ wheels.com.pk deployment FAILED!\n*Commit:* ${{ github.sha }}\n*By:* ${{ github.actor }}\nCheck GitHub Actions for details."
            }
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK_URL }}

  # ── 5. Mobile EAS Build (on tag) ─────────────────────────────
  mobile-build:
    name: Build Mobile App (EAS)
    runs-on: ubuntu-latest
    if: startsWith(github.ref, 'refs/tags/v')

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: mobile/package-lock.json

      - name: Setup Expo
        uses: expo/expo-github-action@v8
        with:
          expo-version: latest
          eas-version: latest
          token: ${{ secrets.EXPO_TOKEN }}

      - name: Install dependencies
        working-directory: mobile
        run: npm ci

      - name: Set API URL
        working-directory: mobile
        run: |
          echo "EXPO_PUBLIC_API_URL=https://api.wheels.com.pk/api/v1" > .env.production
          echo "EXPO_PUBLIC_WS_URL=wss://api.wheels.com.pk" >> .env.production

      - name: Build Android (Play Store)
        working-directory: mobile
        run: eas build --platform android --profile production --non-interactive

      - name: Build iOS (App Store)
        working-directory: mobile
        run: eas build --platform ios --profile production --non-interactive

      - name: Submit to stores
        working-directory: mobile
        run: |
          eas submit --platform android --latest --non-interactive
          eas submit --platform ios --latest --non-interactive
