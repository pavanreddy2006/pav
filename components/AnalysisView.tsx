
import React from 'react';
import { FoodAnalysisResult } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface AnalysisViewProps {
  result: FoodAnalysisResult;
  onReset: () => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ result, onReset }) => {
  const macroData = [
    { name: 'Protein', value: parseInt(result.nutritionalInfo.protein) || 1, color: '#10b981' },
    { name: 'Carbs', value: parseInt(result.nutritionalInfo.carbs) || 1, color: '#3b82f6' },
    { name: 'Fats', value: parseInt(result.nutritionalInfo.fats) || 1, color: '#f59e0b' },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="relative h-64 w-full overflow-hidden">
        <img src={result.imageUrl} alt={result.foodName} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-white/80 text-sm font-medium">Identified Item</p>
              <h2 className="text-3xl font-bold text-white">{result.foodName}</h2>
            </div>
            <div className="bg-emerald-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
              {Math.round(result.confidence * 100)}% Match
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Description */}
        <section>
          <p className="text-gray-600 leading-relaxed italic">"{result.description}"</p>
        </section>

        {/* Nutritional Cards */}
        <section className="grid grid-cols-2 gap-4">
          <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
            <p className="text-emerald-600 text-sm font-semibold uppercase tracking-wider">Calories</p>
            <p className="text-3xl font-bold text-emerald-900">{result.nutritionalInfo.calories}</p>
            <p className="text-emerald-600/70 text-xs">est. kcal / portion</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
            <p className="text-blue-600 text-sm font-semibold uppercase tracking-wider">Health Score</p>
            <div className="flex items-center gap-2">
              <p className="text-3xl font-bold text-blue-900">{result.healthScore}</p>
              <p className="text-blue-600/70 text-sm">/ 10</p>
            </div>
            <div className="w-full bg-blue-200 h-1.5 rounded-full mt-2 overflow-hidden">
               <div className="bg-blue-600 h-full" style={{ width: `${result.healthScore * 10}%` }} />
            </div>
          </div>
        </section>

        {/* Macros Breakdown */}
        <section className="bg-gray-50 rounded-3xl p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Macronutrient Breakdown</h3>
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="h-40 w-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macroData}
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {macroData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3 w-full">
              {macroData.map((macro) => (
                <div key={macro.name} className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: macro.color }} />
                    <span className="font-medium text-gray-700">{macro.name}</span>
                  </div>
                  <span className="font-bold text-gray-900">
                    {macro.name === 'Protein' ? result.nutritionalInfo.protein : 
                     macro.name === 'Carbs' ? result.nutritionalInfo.carbs : 
                     result.nutritionalInfo.fats}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Tips */}
        <section className="space-y-3">
          <h3 className="text-lg font-bold text-gray-900">Health Insights</h3>
          <div className="space-y-2">
            {result.tips.map((tip, idx) => (
              <div key={idx} className="flex gap-3 p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
                <span className="text-emerald-500 mt-1">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </span>
                <p className="text-gray-700 text-sm leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
        </section>

        <button 
          onClick={onReset}
          className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-gray-800 transition-colors shadow-lg"
        >
          Scan Another Item
        </button>
      </div>
    </div>
  );
};

export default AnalysisView;
