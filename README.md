# Math Puzzle TMA

## Структура папок и файлов

```text
math-tma/
├── .github/
│   └── workflows/
│       └── deploy.yml          # Автодеплой на GitHub Pages
├── index.html                  # Точка входа + подключение telegram-web-app.js
├── package.json
├── tsconfig.json
├── vite.config.ts              # base: './' для корректных путей на GitHub Pages
└── src/
    ├── domain/                 # Ядро: чистые типы, генератор, правила игры (0 зависимостей)
    │   ├── entities.ts         # Difficulty, Question, GameProgress, GameState
    │   ├── mathGenerator.ts    # Генерация X op Y = ? и 4 вариантов ответа
    │   └── ports.ts            # Интерфейсы: StoragePort, AdsPort, HapticsPort
    ├── application/            # Сценарии использования (use cases)
    │   └── gameController.ts   # Управление сессией, жизнями, уровнями, рекламой
    ├── infrastructure/         # Конкретные реализации портов
    │   ├── telegramStorage.ts  # CloudStorage (с проверкой >= 6.9) + localStorage
    │   ├── telegramHaptics.ts  # Виброотклик с проверкой версии SDK
    │   └── adsService.ts       # Заглушка (Mock) + место под реальный Ad SDK
    ├── presentation/           # UI-слой (рендер, биндинг событий, тема)
    │   ├── styles.css
    │   └── ui.ts
    └── main.ts                 # Composition Root: связывает слои воедино
```
