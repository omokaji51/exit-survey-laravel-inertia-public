import React from "react"
import { Label } from "@/Components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/Components/ui/radio-group"
import { Checkbox } from "@/Components/ui/checkbox"
import { Textarea } from "@/Components/ui/textarea"

interface Question {
  id: number
  title: string
  type: string
  options: string[] | null
  required: boolean
  order: number
}

interface QuestionRendererProps {
  question: Question
  questionNumber: number
  value: string | string[]
  onChange: (value: string | string[]) => void
}

export function QuestionRenderer({ question, questionNumber, value, onChange }: QuestionRendererProps) {
  const handleRadioChange = (value: string) => {
    onChange(value)
  }

  const handleCheckboxChange = (option: string) => {
    const currentValues = Array.isArray(value) ? value : []
    const newValues = currentValues.includes(option)
      ? currentValues.filter(v => v !== option)
      : [...currentValues, option]
    
    onChange(newValues)
  }

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
  }

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(e.target.value)
  }

  const renderOptions = () => {
    if (!question.options) return null

    let options: string[] = []
    try {
      options = typeof question.options === 'string' 
        ? JSON.parse(question.options) 
        : question.options
    } catch (e) {
      console.error("Failed to parse options:", e)
      return null
    }

    switch (question.type) {
      case 'radio':
        return (
          <RadioGroup
            value={value as string}
            onValueChange={handleRadioChange}
            data-testid={`radio-group-${question.id}`}
          >
            <div className="space-y-3">
              {options.map((option, index) => (
                <div 
                  key={index} 
                  className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
                    value === option 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                  onClick={() => handleRadioChange(option)}
                >
                  <RadioGroupItem 
                    value={option} 
                    id={`option-${index}`}
                    className="mr-3 pointer-events-none"
                    data-testid={`radio-option-${index}`}
                  />
                  <Label 
                    htmlFor={`option-${index}`} 
                    className="flex-grow cursor-pointer text-slate-700 pointer-events-none"
                    data-testid={`label-option-${index}`}
                  >
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        )
      
      case 'checkbox':
        return (
          <div className="space-y-3" data-testid={`checkbox-group-${question.id}`}>
            {options.map((option, index) => (
              <div 
                key={index} 
                className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
                  Array.isArray(value) && value.includes(option)
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
                onClick={() => handleCheckboxChange(option)}
              >
                <Checkbox 
                  id={`checkbox-option-${index}`}
                  checked={Array.isArray(value) && value.includes(option)}
                  onCheckedChange={() => handleCheckboxChange(option)}
                  className="mr-3 pointer-events-none"
                  data-testid={`checkbox-option-${question.id}-${index}`}
                />
                <Label
                  htmlFor={`checkbox-option-${index}`}
                  className="flex-grow cursor-pointer text-slate-700 pointer-events-none"
                  data-testid={`checkbox-label-${index}`}
                >
                  {option}
                </Label>
              </div>
            ))}
          </div>
        )
      
      case 'select':
        return (
          <RadioGroup
            value={value as string}
            onValueChange={handleRadioChange}
            data-testid={`select-group-${question.id}`}
          >
            <div className="space-y-3">
              {options.map((option, index) => (
                <div 
                  key={index} 
                  className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
                    value === option 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                  onClick={() => handleRadioChange(option)}
                >
                  <RadioGroupItem 
                    value={option} 
                    id={`select-option-${index}`}
                    className="mr-3 pointer-events-none"
                    data-testid={`select-option-${index}`}
                  />
                  <Label 
                    htmlFor={`select-option-${index}`} 
                    className="flex-grow cursor-pointer text-slate-700 pointer-events-none"
                    data-testid={`select-label-${index}`}
                  >
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        )
      
      default:
        return null
    }
  }

  const renderQuestionContent = () => {
    if (question.type === 'textarea') {
      return (
        <div className="space-y-4">
          <Textarea
            value={value as string || ''}
            onChange={handleTextChange}
            rows={6}
            placeholder="こちらにご意見をご記入ください..."
            className="w-full resize-none p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            data-testid="textarea-response"
          />
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>{question.required ? '必須回答' : '任意回答'}</span>
            <span data-testid="character-count">{(value as string || '').length} 文字</span>
          </div>
        </div>
      );
    }
    
    if (question.type === 'text') {
      return (
        <div className="space-y-4">
          <input
            type="text"
            value={value as string || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="回答を入力してください..."
            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            data-testid="text-response"
          />
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>{question.required ? '必須回答' : '任意回答'}</span>
            <span data-testid="character-count">{(value as string || '').length} 文字</span>
          </div>
        </div>
      );
    }
    
    return renderOptions();
  };

  return (
    <div className="mb-12" data-testid={`question-${question.id}`}>
      <div className="flex items-start space-x-3 mb-6">
        <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-semibold">
          {questionNumber}
        </span>
        <div className="flex-grow">
          <h2 className="text-lg font-semibold text-slate-800 mb-2" data-testid={`question-title-${question.id}`}>
            {question.title}
          </h2>
          {renderQuestionContent()}
        </div>
      </div>
    </div>
  )
}
