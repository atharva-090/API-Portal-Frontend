import type { ReactNode } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

interface PageWrapperProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

const SIDEBAR_W = 220;

export default function PageWrapper({ title, subtitle, children }: PageWrapperProps) {
  return (
    <>
      <Sidebar />
      <div
        style={{
          marginLeft: SIDEBAR_W,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          width: `calc(100% - ${SIDEBAR_W}px)`,
        }}
      >
        <TopBar title={title} subtitle={subtitle} />
        <main style={{ flex: 1, padding: 24, backgroundColor: '#eef2f6' }}>
          {children}
        </main>
      </div>
    </>
  );
}
