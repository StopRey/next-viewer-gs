# Інструкція з інтеграції

## Швидкий старт

1. **Скопіюйте папку `next-viewer`** в ваш існуючий Next.js проєкт або використовуйте як окремий проєкт.

2. **Встановіть залежності:**
```bash
cd next-viewer
npm install
```

3. **Запустіть проєкт:**
```bash
npm run dev
```

## Використання як компонент

### Базовий приклад

```tsx
'use client';

import ModelViewer from '@/components/viewer/ModelViewer';

export default function MyPage() {
  return (
    <div className="w-full h-screen">
      <ModelViewer />
    </div>
  );
}
```

### З URL моделі

```tsx
<ModelViewer modelUrl="https://example.com/model.glb" />
```

### В модальному вікні

```tsx
'use client';

import { useState } from 'react';
import ModelViewer from '@/components/viewer/ModelViewer';

export default function ModelModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [modelUrl, setModelUrl] = useState('');

  return (
    <>
      <button onClick={() => setIsOpen(true)}>
        Відкрити вьювер
      </button>
      
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-75">
          <div className="relative w-full h-full">
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 z-10 bg-white px-4 py-2 rounded"
            >
              Закрити
            </button>
            <ModelViewer modelUrl={modelUrl} />
          </div>
        </div>
      )}
    </>
  );
}
```

### В окремому вікні/iframe

```tsx
// Створіть окрему сторінку для вьювера
// app/viewer/page.tsx
import ModelViewer from '@/components/viewer/ModelViewer';

export default function ViewerPage() {
  const searchParams = useSearchParams();
  const modelUrl = searchParams.get('url');

  return (
    <div className="w-screen h-screen">
      <ModelViewer modelUrl={modelUrl || undefined} />
    </div>
  );
}

// Використання:
<iframe src={`/viewer?url=${encodeURIComponent(modelUrl)}`} />
```

## API

### ModelViewer Props

| Prop | Type | Опис |
|------|------|------|
| `modelUrl` | `string?` | URL моделі для завантаження |
| `className` | `string?` | CSS класи для контейнера |
| `style` | `React.CSSProperties?` | Інлайн стилі |

## Drag & Drop

Viewer автоматично підтримує drag & drop файлів. Просто перетягніть `.glb`, `.gltf` або `.ply` файл на canvas.

## Налаштування

Всі налаштування знаходяться в `components/viewer/ModelViewer.tsx` в об'єкті `observerData`. Ви можете змінити:

- Камера (FOV, tonemapping, режим)
- Skybox
- Освітлення
- Debug опції

## Статичні файли

Всі статичні ресурси (WASM бібліотеки, skybox текстури) знаходяться в `public/static/`. Переконайтеся, що вони доступні під час збірки.

## Production Build

```bash
npm run build
npm start
```

## Примітки

- Viewer ініціалізується тільки на клієнті (`'use client'`)
- Canvas автоматично підлаштовується під розмір контейнера
- Підтримуються форматы: `.glb`, `.gltf`, `.ply`
