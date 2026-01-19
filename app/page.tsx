'use client';

import { useSearchParams } from 'next/navigation';
import ModelViewer from '@/components/viewer/ModelViewer';

export default function Home() {
  const searchParams = useSearchParams();
  const pathParam = searchParams.get('path');
  const urlParam = searchParams.get('url');

  // Обробляємо параметри: path для локальних файлів, url для зовнішніх
  let processedUrl: string | undefined;

  if (pathParam) {
    // Локальний файл - просто використовуємо path
    processedUrl = pathParam.startsWith('/') ? pathParam : `/${pathParam}`;
  } else if (urlParam) {
    // Зовнішній URL - обробляємо через проксі
    let targetUrl = urlParam;
    
    // Додаємо протокол, якщо його немає
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://') && !targetUrl.startsWith('/')) {
      targetUrl = `https://${targetUrl}`;
    }
    
    // Якщо це зовнішній URL (не локальний файл), використовуємо проксі
    if (targetUrl.startsWith('http://') || targetUrl.startsWith('https://')) {
      const encodedUrl = encodeURIComponent(targetUrl);
      processedUrl = `/api/proxy?url=${encodedUrl}`;
    } else {
      // Локальний файл без протоколу
      processedUrl = targetUrl.startsWith('/') ? targetUrl : `/${targetUrl}`;
    }
  }

  return (
    <div className="w-screen h-screen">
      <ModelViewer modelUrl={processedUrl} />
    </div>
  );
}
