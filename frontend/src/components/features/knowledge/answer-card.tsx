import { useTranslations } from 'next-intl';
import { ChatCircleIcon } from '@phosphor-icons/react/ssr';

interface AnswerCardProps {
  answer: string;
}

export function AnswerCard({ answer }: AnswerCardProps) {
  const t = useTranslations('knowledge');
  return (
    <div className="mb-6 bg-card rounded-card shadow-graf p-7">
      <h3 className="text-xl font-semibold tracking-[-0.025em] mb-3 flex items-center gap-2">
        <ChatCircleIcon size={20} className="text-muted-foreground" />
        {t('answer')}
      </h3>
      <p className="text-foreground whitespace-pre-wrap">{answer}</p>
    </div>
  );
}
