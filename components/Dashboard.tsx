
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { CalculationResult, OrderStatus } from '../types';

interface DashboardProps {
  results: CalculationResult;
  status: OrderStatus;
}

const Dashboard: React.FC<DashboardProps> = ({ results, status }) => {
  const chartData = [
    { name: 'Custo Un.', value: results.breakdown.unit, color: '#fbbf24' },
    { name: 'Impostos (s/ Custo)', value: results.breakdown.taxes, color: '#f43f5e' },
    { name: 'Frete Saída', value: results.breakdown.shipping, color: '#10b981' },
    { name: 'Custos Fixos', value: results.breakdown.fixed, color: '#64748b' },
  ].filter(d => d.value > 0);

  const getStatusLabel = (s: OrderStatus) => {
    switch(s) {
      case 'vendido': return 'Vendido';
      case 'enviando': return 'Em Trânsito';
      case 'entregue': return 'Finalizado';
      case 'cancelado': return 'Cancelado';
      default: return 'Pendente';
    }
  };

  const getStatusColor = (s: OrderStatus) => {
    switch(s) {
      case 'vendido': return 'text-emerald-600 bg-emerald-50 ring-emerald-100';
      case 'enviando': return 'text-blue-600 bg-blue-50 ring-blue-100';
      case 'entregue': return 'text-yellow-600 bg-yellow-50 ring-yellow-100';
      case 'cancelado': return 'text-rose-600 bg-rose-50 ring-rose-100';
      default: return 'text-slate-500 bg-slate-50 ring-slate-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Resumo Financeiro Individual</h3>
        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ring-1 ${getStatusColor(status)}`}>
          {getStatusLabel(status)}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Custo Total</p>
          <p className="text-lg font-black text-slate-800">£ {results.totalCost.toFixed(2)}</p>
          <p className="text-[9px] text-slate-400 mt-1">Custo + Taxas + Frete</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Repasse (Payout)</p>
          <p className="text-lg font-black text-yellow-600">£ {results.payout.toFixed(2)}</p>
          <p className="text-[9px] text-slate-400 mt-1">Sobra p/ pagar o produto</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Lucro Líquido</p>
          <p className={`text-lg font-black ${results.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            £ {results.netProfit.toFixed(2)}
          </p>
          <p className="text-[9px] text-slate-400 mt-1">Margem: {results.currentMargin.toFixed(1)}%</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Sugestão de Venda</p>
          <p className="text-lg font-black text-amber-600">£ {results.suggestedPrice.toFixed(2)}</p>
          <p className="text-[9px] text-slate-400 mt-1">Para margem de {results.currentMargin.toFixed(0)}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-[320px] flex flex-col">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-4">Composição de Custos</h4>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `£ ${value.toFixed(2)}`} />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-[320px] flex flex-col">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-4">Payout vs Custo</h4>
          <ResponsiveContainer width="100%" height="100%">
            {/* Fix: results.unitCost does not exist on type 'CalculationResult', replaced with results.breakdown.unit */}
            <BarChart data={[{ name: 'Comparativo', payout: results.payout, cost: results.breakdown.unit }]}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" hide />
              <YAxis hide />
              <Tooltip formatter={(value: number) => `£ ${value.toFixed(2)}`} />
              <Legend verticalAlign="bottom" height={36} />
              <Bar name="Recebimento" dataKey="payout" fill="#fbbf24" radius={[4, 4, 0, 0]} />
              <Bar name="Custo Aquisição" dataKey="cost" fill="#94a3b8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
