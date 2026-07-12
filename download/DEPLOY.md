# Quiet Day / Тихий день — Автономный деплой через API

Полная инструкция для деплоя приложения через REST API GitHub, Vercel и Telegram Bot API без входа в веб-интерфейсы.

## 1. Подготовка кредентиалов

Получите:
- **GitHub PAT** (Personal Access Token): https://github.com/settings/tokens — classic token с правами `repo`, `workflow`
- **Vercel token**: https://vercel.com/account/tokens — с правами на деплой
- **Telegram bot token**: создайте бота через [@BotFather](https://t.me/BotFather) → `/newbot`
- **Ваш Telegram user ID**: узнайте через [@userinfobot](https://t.me/userinfobot) или отправьте `/start` боту

## 2. Установка переменных окружения локально

```bash
export GH_USER="your-github-username"
export GH_TOKEN="ghp_xxxxxxxxxxxx"
export VERCEL_TOKEN="vcl_xxxxxxxxxxxx"
export BOT_TOKEN="123456789:AAExxxxxxxxxxxxxxxxxxxxxxxx"
export OWNER_TG_ID="123456789"
export APP_NAME="quiet-day"
export APP_URL=""  # будет установлен после деплоя
```

## 3. Создание GitHub-репозитория

```bash
# Инициализация
cd /path/to/quiet-day
git init
git branch -M main

# Создать репозиторий через API
curl -X POST -H "Authorization: token $GH_TOKEN" \
  https://api.github.com/user/repos \
  -d "{\"name\":\"$APP_NAME\",\"private\":false,\"description\":\"Quiet Day — wellness dashboard\"}"

# Привязать remote с токеном
git remote add origin "https://x-access-token:$GH_TOKEN@github.com/$GH_USER/$APP_NAME.git"

# Первый commit + push
git add .
git commit -m "Initial commit: Quiet Day wellness app"
git push -u origin main
```

## 4. Создание Vercel-проекта + деплой

```bash
# Получить Vercel user ID (сохранить VERCEL_USER_ID)
curl -s -H "Authorization: Bearer $VERCEL_TOKEN" https://api.vercel.com/v2/user | jq -r '.user.uid'

# Создать проект с Git-интеграцией
curl -X POST -H "Authorization: Bearer $VERCEL_TOKEN" \
  "https://api.vercel.com/v9/projects" \
  -d "{
    \"name\":\"$APP_NAME\",
    \"framework\":\"nextjs\",
    \"gitRepository\":{
      \"type\":\"github\",
      \"repo\":\"$GH_USER/$APP_NAME\"
    }
  }"

# Сохранить PRJ_ID из ответа
export PRJ_ID=$(curl -s -H "Authorization: Bearer $VERCEL_TOKEN" \
  "https://api.vercel.com/v9/projects/$APP_NAME" | jq -r '.id')

# Установить env vars
for KV in "BOT_TOKEN=$BOT_TOKEN" "OWNER_TG_ID=$OWNER_TG_ID" "CRON_SECRET=$(openssl rand -hex 16)" "GITHUB_WEBHOOK_SECRET=$(openssl rand -hex 16)"; do
  KEY="${KV%%=*}"
  VAL="${KV#*=}"
  curl -X POST -H "Authorization: Bearer $VERCEL_TOKEN" \
    "https://api.vercel.com/v9/projects/$PRJ_ID/env" \
    -d "{\"key\":\"$KEY\",\"value\":\"$VAL\",\"type\":\"encrypted\",\"target\":[\"production\",\"preview\",\"development\"]}"
done

# Получить URL после первого авто-деплоя (Vercel деплоит автоматически при push)
# Или триггернуть вручную:
curl -X POST -H "Authorization: Bearer $VERCEL_TOKEN" \
  "https://api.vercel.com/v13/deployments" \
  -d "{\"name\":\"$APP_NAME\",\"project\":\"$PRJ_ID\",\"target\":\"production\",\"gitSource\":{\"type\":\"github\",\"repo\":\"$GH_USER/$APP_NAME\",\"ref\":\"main\"}}"

# Установить APP_URL (после получения домена вида quiet-day-xxx.vercel.app)
export APP_URL="https://quiet-day-xxx.vercel.app"

# Добавить APP_URL в Vercel env
curl -X POST -H "Authorization: Bearer $VERCEL_TOKEN" \
  "https://api.vercel.com/v9/projects/$PRJ_ID/env" \
  -d "{\"key\":\"APP_URL\",\"value\":\"$APP_URL\",\"type\":\"encrypted\",\"target\":[\"production\",\"preview\",\"development\"]}"
```

## 5. Настройка Telegram-бота

```bash
# Установить webhook
curl -s -X POST "https://api.telegram.org/bot$BOT_TOKEN/setWebhook" \
  -H "Content-Type: application/json" \
  -d "{\"url\":\"$APP_URL/api/bot-webhook\",\"allowed_updates\":[\"message\",\"callback_query\"]}"

# Установить menu button → открывает веб-версию
curl -s -X POST "https://api.telegram.org/bot$BOT_TOKEN/setChatMenuButton" \
  -H "Content-Type: application/json" \
  -d "{\"menu_button\":{\"type\":\"web_app\",\"text\":\"🎮 Играть\",\"web_app\":{\"url\":\"$APP_URL\"}}}"

# Проверить
curl -s "https://api.telegram.org/bot$BOT_TOKEN/getWebhookInfo" | jq
curl -s "https://api.telegram.org/bot$BOT_TOKEN/getMe" | jq
```

## 6. GitHub webhook → уведомления о push/deploy в Telegram

```bash
curl -X POST -H "Authorization: token $GH_TOKEN" \
  "https://api.github.com/repos/$GH_USER/$APP_NAME/hooks" \
  -d "{
    \"name\":\"web\",
    \"active\":true,
    \"events\":[\"push\",\"deployment_status\"],
    \"config\":{
      \"url\":\"$APP_URL/api/github-webhook\",
      \"content_type\":\"json\"
    }
  }"
```

## 7. Health-check cron (ежечасно через GitHub Actions)

Vercel Hobby поддерживает только daily cron в `vercel.json`. Для ежечасного health-check используйте GitHub Actions:

```yaml
# .github/workflows/health-check.yml
name: Hourly Health Check
on:
  schedule:
    - cron: '0 * * * *'  # каждый час
  workflow_dispatch:

jobs:
  health-check:
    runs-on: ubuntu-latest
    steps:
      - run: |
          curl -s -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}" \
            "$APP_URL/api/health-check"
```

## 8. Проверка после деплоя

```bash
# Health-check
curl -s "$APP_URL/api/health-check" | jq

# TTS
curl -s -X POST "$APP_URL/api/tts" \
  -H "Content-Type: application/json" \
  -d '{"text":"Тихий день","lang":"ru","gender":"female"}' \
  -o /tmp/test.mp3 -w "%{http_code} %{content_type}\n"

# Bot webhook
curl -s "$APP_URL/api/bot-webhook" | jq

# Telegram-бот в мессенджере: /start, /menu, /help
```

## 9. Структура проекта

```
src/
├── app/
│   ├── page.tsx                  # Главная (дашборд)
│   ├── layout.tsx                # PWA meta + Telegram SDK + ErrorBoundary
│   ├── globals.css               # 4 динамические темы (morning/day/dusk/night)
│   └── api/
│       ├── tts/route.ts          # TTS через node-edge-tts (бесплатно)
│       ├── bot-webhook/route.ts  # Telegram-бот (stateless)
│       ├── github-webhook/route.ts
│       ├── health-check/route.ts
│       └── cron/daily/route.ts   # Вечерняя рефлексия (daily cron)
├── lib/
│   ├── i18n/                     # RU/EN
│   ├── wellness/types.ts         # Типы + паттерны дыхания
│   ├── store/wellnessStore.ts    # Zustand + persist + migrate
│   ├── audio/
│   │   ├── AudioEngine.ts        # Web Audio API: SFX + эмбиент
│   │   └── ttsService.ts         # TTS очередь с кэшем
│   └── haptics.ts                # Вибро + audio haptics (Safari iOS)
└── components/wellness/
    ├── WaterCard, BreathingCard, MoodCard, SleepCard, MovementCard, ReflectionCard
    ├── StatsPanel (heatmap + тренды + инсайты + экспорт JSON)
    ├── SettingsPanel
    ├── ThemeSync, ErrorBoundary, InstallButton, ServiceWorkerRegister

public/
├── manifest.json                 # PWA
├── sw.js                         # Service Worker
└── icons/                        # 192/512 PNG + SVG
```

## 10. Возможные проблемы

| Симптом | Решение |
|---------|---------|
| `Module not found: node-edge-tts` | `bun add node-edge-tts` |
| TTS возвращает 500 | Проверьте логи Vercel — Microsoft Edge TTS иногда недоступен |
| Telegram-бот не отвечает | `curl getWebhookInfo` — посмотрите `last_error_message` |
| Аудио не работает в Safari iOS | Требуется user gesture — кликните в любом месте |
| `localStorage` крашит после обновления | Bump `version` в Zustand persist + напишите `migrate` |
| Vercel cron не работает | На Hobby только daily. Для hourly — GitHub Actions |

## 11. Ключевые принципы (из гайда)

1. **Stateless бот**: состояние кодируется в `callback_data` (≤64 байт)
2. **pendingAnswer в state**: не брать из `journal[0]`
3. **Audio haptics для Safari iOS**: `navigator.vibrate` не работает
4. **`getAudioCtx().resume()` на каждый gesture**: Safari iOS требует
5. **GitHub Actions для hourly cron**: Vercel Hobby = только daily
6. **`.gitignore` первым**: до любого commit
7. **Возвращай HTTP 200 даже при ошибке webhook**: иначе Telegram ретраит
8. **Zustand persist + migrate**: всегда bump version при изменении схемы
