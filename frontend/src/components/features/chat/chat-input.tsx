import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PaperPlaneTiltIcon } from '@phosphor-icons/react/ssr';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
}

export function ChatInput({ value, onChange, onSend, disabled }: ChatInputProps) {
  const t = useTranslations('chat');
  return (
    <div className="p-5 pt-3 bg-background shrink-0 mt-auto">
      <div className="flex gap-2 max-w-4xl mx-auto">
        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && onSend()}
          placeholder={t('placeholder')}
          disabled={disabled}
          className="flex-1"
        />
        <Button
          onClick={onSend}
          disabled={disabled || !value.trim()}
        >
          <PaperPlaneTiltIcon size={20} />
        </Button>
      </div>
    </div>
  );
}
