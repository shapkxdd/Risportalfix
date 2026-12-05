# RisPortal — IDE для Telegram-ботов

Мобильная браузерная среда для написания и тестирования логики Telegram-ботов. Разработчик: Shapk из RisCompany — https://t.me/Ris_Company

## Что работает
- Редактор Python: подсветка, нумерация строк, автоотступы, Tab, масштаб (A−/A+ и щипок).
- Run: Python (Pyodide) в Web Worker, интерфейс не блокируется, лимит времени 30 с (`js/config.js`).
- Проверка синтаксиса перед запуском: тип, строка, причина; код не запускается; строка подсвечивается красным, редактор прокручивается к ней.
- Runtime-ошибки: настоящий traceback и номер строки из `main.py`.
- Terminal — честный статус, без имитации системной оболочки. PIP — недоступен. Ris Host — в разработке.

## Ограничения (честно)
- Браузерный запуск **не** обеспечивает круглосуточную работу бота: вкладка закрылась — процесс умер.
- В Pyodide нет сокетов, поэтому `aiogram`/`python-telegram-bot` с реальным подключением к Telegram здесь не работают. Тестируйте логику обработчиков.
- `input()` не поддерживается. Первая загрузка Python требует интернета (~10 МБ с CDN).
- **Не вставляйте токены бота в код фронтенда.** Всё, что в браузере, видно пользователю.

## Архитектура
```
index.html
css/style.css
js/config.js    настройки (runtime, таймаут, backendUrl)
js/project.js   файлы проекта (сейчас main.py; готово к нескольким файлам)
js/editor.js    редактор;  js/highlight.js — подсветка
js/windows.js   окна;      js/main.js — связывание UI
js/runner.js    PyodideRunner и заглушка RemoteRunner (единый интерфейс run/stop)
js/worker.js    Python в Web Worker
```
Чтобы подключить сервер: реализуйте `RemoteRunner.run()` (WebSocket/HTTP, токены хранятся на сервере) и поставьте `runtime: 'remote'` в `config.js`.

## GitHub Pages
Загрузите содержимое папки в репозиторий → Settings → Pages → Deploy from branch → `main` / root. Custom domain не используется. Открывать нужно по https, не через `file://` (ES-модули и Worker).
