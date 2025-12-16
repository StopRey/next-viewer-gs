# Next.js Model Viewer

Next.js проєкт з інтегрованим 3D Model Viewer на базі PlayCanvas.

## Особливості

- Чистий вьювер без зайвих кнопок та панелей
- Підтримка glTF, GLB та PLY файлів
- Drag & Drop завантаження
- Інтеграція як React компонент

## Встановлення

```bash
npm install
```

## Запуск

```bash
npm run dev
```

Відкрийте [http://localhost:3000](http://localhost:3000) у браузері.

## Використання

### Базове використання

```tsx
import ModelViewer from '@/components/viewer/ModelViewer';

export default function MyPage() {
  return (
    <div className="w-screen h-screen">
      <ModelViewer />
    </div>
  );
}
```

### З URL моделі

```tsx
<ModelViewer modelUrl="https://example.com/model.glb" />
```

### З кастомними стилями

```tsx
<ModelViewer 
  modelUrl="/models/my-model.glb"
  className="rounded-lg shadow-lg"
  style={{ width: '800px', height: '600px' }}
/>
```

## Структура проєкту

```
next-viewer/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Головна сторінка
│   └── layout.tsx          # Layout
├── components/
│   └── viewer/
│       └── ModelViewer.tsx # React компонент вьювера
├── lib/                    # Бібліотека вьювера
│   ├── viewer.ts          # Основний клас Viewer
│   ├── app.ts             # PlayCanvas App
│   ├── material.ts        # Матеріали
│   ├── types.ts           # TypeScript типи
│   └── ...                # Інші файли
└── public/
    └── static/            # Статичні ресурси
        ├── lib/           # WASM бібліотеки
        └── skybox/        # Skybox текстури
```

## API компонента ModelViewer

### Props

- `modelUrl?: string` - URL моделі для завантаження
- `className?: string` - CSS класи для контейнера
- `style?: React.CSSProperties` - Інлайн стилі

## Інтеграція в існуючий сайт

1. Скопіюйте папку `next-viewer` в ваш проєкт
2. Встановіть залежності: `npm install`
3. Імпортуйте компонент:

```tsx
import ModelViewer from '@/components/viewer/ModelViewer';
```

4. Використовуйте в будь-якому місці вашого сайту:

```tsx
<div className="model-viewer-container">
  <ModelViewer modelUrl="/path/to/model.glb" />
</div>
```

## Примітки

- Viewer автоматично ініціалізується при монтуванні компонента
- Підтримується drag & drop файлів на canvas
- Всі статичні ресурси знаходяться в `/public/static/`
