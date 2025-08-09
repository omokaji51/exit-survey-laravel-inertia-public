import React from 'react'
import { Head } from '@inertiajs/react'

export default function Test() {
  console.log('Test component is rendering!')
  
  return (
    <>
      <Head title="Test Page" />
      <div style={{ padding: '20px', backgroundColor: 'red', color: 'white' }}>
        <h1>React Test Page</h1>
        <p>If you see this with red background, React is working!</p>
        <button onClick={() => alert('JavaScript is working!')}>
          Click me to test JavaScript
        </button>
      </div>
      
      <div className="p-8 bg-blue-500 text-white mt-4">
        <h2 className="text-2xl font-bold">Tailwind Test</h2>
        <p className="text-lg">If this has blue background and proper styling, Tailwind is working!</p>
        <button className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mt-2">
          Tailwind Button
        </button>
      </div>
    </>
  )
}