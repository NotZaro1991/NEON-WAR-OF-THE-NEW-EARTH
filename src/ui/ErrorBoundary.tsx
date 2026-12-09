import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดที่ไม่คาดคิด';
    return { hasError: true, message };
  }

  componentDidCatch(error: unknown): void {
    console.error('[NEON WARFARE] UI ErrorBoundary caught:', error);
  }

  private readonly handleRecover = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#060B14] px-6 text-center text-[#E8F4FF]">
          <div className="max-w-md rounded-xs border border-[#35BFFF]/45 bg-[#0A1626] p-6 shadow-2xl">
            <h1 className="font-display text-xl font-bold tracking-wider text-[#00F0FF]">
              ระบบกู้คืนสนามรบ NEON WARFARE
            </h1>
            <p className="mt-2 text-sm text-[#9FB7CF]">
              ตรวจพบข้อผิดพลาดชั่วคราวในหน้าจอแสดงผล คุณสามารถกู้คืนการรบต่อได้ทันที
            </p>
            {this.state.message && (
              <p className="mt-2 rounded-xs bg-[#060E1A] px-2.5 py-1.5 font-mono text-xs text-[#FF8A9A]">
                {this.state.message}
              </p>
            )}
            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={this.handleRecover}
                className="rounded-xs border border-[#35BFFF] bg-[#0F2A44] px-4 py-1.5 text-sm font-semibold text-[#E8F4FF] hover:bg-[#173B5E]"
              >
                กู้คืนสนามรบ
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-xs border border-[#43E68B]/60 bg-[#0D2B22] px-4 py-1.5 text-sm font-semibold text-[#43E68B] hover:bg-[#133D30]"
              >
                รีโหลดหน้าเกม
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
