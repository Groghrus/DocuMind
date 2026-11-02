import { useTranslations } from 'next-intl';
import { ChatCircleIcon } from '@phosphor-icons/react/ssr';

interface AnswerCardProps {
  answer: string;
}

export function AnswerCard({ answer }: AnswerCardProps) {
  const t = useTranslations('knowledge');
  return (
    <div className="mb-6 bg-card rounded-xl border border-border p-6">
      <h3 className="font-semibold mb-2 flex items-center gap-2">
        <ChatCircleIcon size={18} className="text-primary" />
        {t('answer')}
      </h3>
      <p className="text-foreground whitespace-pre-wrap">{answer}</p>
    </div>
  );
}
