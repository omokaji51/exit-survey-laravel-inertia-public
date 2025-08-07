import React from "react"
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
  value: string | string[]
  onChange: (value: string | string[]) => void
}

export function QuestionRenderer({ question, value, onChange }: QuestionRendererProps) {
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
            className="space-y-2 mt-3"
            data-testid={`radio-group-${question.id}`}
          >
            {options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem 
                  value={option} 
                  id={`${question.id}-option-${index}`}
                  data-testid={`radio-option-${question.id}-${index}`}
                />
                <label 
                  htmlFor={`${question.id}-option-${index}`}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {option}
                </label>
              </div>
            ))}
          </RadioGroup>
        )
      
      case 'checkbox':
        return (
          <div className="space-y-2 mt-3" data-testid={`checkbox-group-${question.id}`}>
            {options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Checkbox 
                  id={`${question.id}-option-${index}`}
                  checked={Array.isArray(value) && value.includes(option)}
                  onCheckedChange={() => handleCheckboxChange(option)}
                  data-testid={`checkbox-option-${question.id}-${index}`}
                />
                <label
                  htmlFor={`${question.id}-option-${index}`}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {option}
                </label>
              </div>
            ))}
          </div>
        )
      
      case 'select':
        return (
          <select
            value={value as string}
            onChange={handleSelectChange}
            className="w-full mt-3 p-2 border border-gray-300 rounded-md"
            data-testid={`select-${question.id}`}
          >
            <option value="">選択してください</option>
            {options.map((option, index) => (
              <option 
                key={index} 
                value={option}
                data-testid={`select-option-${question.id}-${index}`}
              >
                {option}
              </option>
            ))}
          </select>
        )
      
      default:
        return null
    }
  }

  if (question.type === 'textarea') {
    return (
      <div className="space-y-2">
        <label 
          htmlFor={`textarea-${question.id}`}
          className="text-sm font-medium leading-none"
        >
          {question.title}
          {question.required && <span className="text-red-500 ml-1">*</span>}
        </label>
        <Textarea
          id={`textarea-${question.id}`}
          value={value as string}
          onChange={handleTextChange}
          placeholder="ここに回答を入力してください"
          className="min-h-[120px]"
          data-testid={`textarea-${question.id}`}
        />
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="text-sm font-medium leading-none">
        {question.title}
        {question.required && <span className="text-red-500 ml-1">*</span>}
      </div>
      {renderOptions()}
    </div>
  )
}
