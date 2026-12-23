import { Button } from '@/components/ui/button';
import { MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
      <div className="text-center max-w-md px-6">
        <MagnifyingGlassIcon size={64} className="mx-auto mb-4 text-muted-foreground" weight="regular" />
        <h1 className="text-[40px] font-semibold tracking-[-1px] mb-2">404</h1>
        <p className="text-muted-foreground mb-6">
          Страница не найдена. Возможно, она была удалена или перемещена.
        </p>
        <Link href="/dashboard">
          <Button>На главную</Button>
        </Link>
      </div>
    </div>
  );
}
