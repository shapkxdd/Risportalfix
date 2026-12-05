// Модель проекта. Уже хранит набор файлов — позже достаточно добавить UI вкладок.
const KEY = 'risportal.project.v1';
const DEFAULT = `# main.py — логика Telegram-бота.
# Токен не храните в коде: на сервере берите его из переменной окружения.

COMMANDS = {}

def command(name):
    def register(func):
        COMMANDS[name] = func
        return func
    return register

@command("/start")
def start(user):
    return f"Привет, {user}! Я бот на RisPortal."

@command("/help")
def help_(user):
    return "Доступные команды: " + ", ".join(COMMANDS)

def handle(text, user="Ris"):
    func = COMMANDS.get(text)
    return func(user) if func else "Неизвестная команда"

for message in ["/start", "/help", "/ping"]:
    print(f"> {message}")
    print(handle(message))
`;

export class Project {
  constructor() {
    this.files = { 'main.py': DEFAULT };
    this.active = 'main.py';
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.files && typeof s.files['main.py'] === 'string') {
        this.files = s.files;
        this.active = s.active in s.files ? s.active : 'main.py';
      }
    } catch (e) { /* хранилище недоступно — работаем в памяти */ }
  }
  get code() { return this.files[this.active]; }
  set code(v) { this.files[this.active] = v; this.save(); }
  save() {
    try { localStorage.setItem(KEY, JSON.stringify({ files: this.files, active: this.active })); } catch (e) {}
  }
}
