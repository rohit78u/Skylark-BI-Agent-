'use client';

import { Suspense } from 'react';
import { ChatInterface } from '@/components/ChatInterface';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';

export default function AiAnalystPage() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <ChatInterface />
    </Suspense>
  );
}
