# Сайт фракции KULT (GitHub Pages)

Статический сайт фракции KULT: тайное общество, состав, устав, штрафы и летопись сезона.
Никаких серверных скриптов и секретов не содержит — можно смело класть в публичный репозиторий.

Живой сайт: **https://nemo-prog.github.io/kult-site/**

Кнопка «Вступить» ведёт на бессрочное приглашение в Discord-канал заявок:
`https://discord.gg/DMgXYqc8Jb` (created with `max_age=0`, `max_uses=0`).

Автообновление данных включено: бот пересобирает `data.js` и публикует его в репозиторий через `gh api` (настройка — в `site-repo.json` в корне папки бота).

## Что лежит здесь

- `index.html` — страница
- `styles.css` — оформление
- `app.js` — рендер данных
- `data.js` — данные (генерируются из локальных JSON бота)
- `.nojekyll` — чтобы GitHub Pages не трогал файлы

## Первый запуск

1. Установи Git: https://git-scm.com/download/win
2. На GitHub создай **публичный** репозиторий, например `kult-site`.
3. Войди в GitHub CLI: `gh auth login` (или открытый репозиторий можно пушить через браузер/токен).
4. Скопируй **содержимое папки `site`** в новую папку репозитория.
5. В папке репозитория выполни:

```bat
git init
git add .
git commit -m "KULT site"
git branch -M main
git remote add origin https://github.com/<твой-логин>/<репозиторий>.git
git push -u origin main
```

6. В репозитории: **Settings → Pages → Build and deployment** → Source: `Deploy from a branch`, Branch: `main` / `root` → Save.
7. Сайт будет по адресу `https://<твой-логин>.github.io/<репозиторий>/`.

## Обновление данных

Данные берутся из `fraction-members.json`, `stats.json` и `fines-history.json` в корне папки бота.

```bat
cd C:\Users\olina\Downloads\afk-bot
node generate-site-data.js
```

Потом скопируй обновлённый `site/data.js` в репозиторий и сделай `git add`, `git commit`, `git push`.

## Важно

- Не копируй в репозиторий `bot.js`, `settings.json`, `stats.json`, `panel-auth.json`, `verify.*.json`, `userbots/` — там токены и пароли.
- В `data.js` попадают только MC-ники, время в игре, штрафы и координаты сундука штрафов.
- Discord ID и пароли на сайт не попадают.
