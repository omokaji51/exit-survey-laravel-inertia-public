interface ProgressBarProps {
  currentQuestion: number;
  totalQuestions: number;
}

export function ProgressBar({ currentQuestion, totalQuestions }: ProgressBarProps) {
  const percentage = (currentQuestion / totalQuestions) * 100;
  
  return (
    <div className="mb-8" data-testid="progress-container">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-slate-700">進捗状況</span>
        <span className="text-sm text-slate-500" data-testid="progress-text">
          {currentQuestion} / {totalQuestions} 完了
        </span>
      </div>
      <div className="w-full bg-slate-200 rounded-full h-2">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
          style={{ width: `${percentage}%` }}
          data-testid="progress-bar"
        />
      </div>
    </div>
  );
}
