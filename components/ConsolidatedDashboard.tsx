
import React from 'react';
import { ProductCosts, calculateProductResults } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  products: ProductCosts[];
}

const ConsolidatedDashboard: React.FC<Props> = ({ products }) => {
  // Cálculo Global (Potencial 100%)
  const global = products.reduce((acc, p) => {
    const res = calculateProductResults(p);
    acc.investment += res.totalCost;
    acc.revenue += p.salePrice;
    acc.taxes += res.totalTax;
    acc.profit += res.netProfit;
    return acc;
  }, { investment: 0, revenue: 0, taxes: 0, profit: 0 });

  // Cálculo Apenas Realizado (Vendidos)
  const soldItems = products.filter(p => p.status === 'vendido');
  const realized = soldItems.reduce((acc, p) => {
    const res = calculateProductResults(p);
    acc.investmentReturned += res.totalCost; // Capital que já voltou
    acc.revenueGenerated += p.salePrice;    // Dinheiro que entrou
    acc.actualProfit += res.netProfit;      // Lucro real no bolso
    return acc;
  }, { investmentReturned: 0, revenueGenerated: 0, actualProfit: 0 });

  // Cálculo Capital em Estoque (Não vendidos)
  const inStockItems = products.filter(p => p.status !== 'vendido' && p.status !== 'cancelado');
  const inStockInvestment = inStockItems.reduce((acc, p) => {
    const res = calculateProductResults(p);
    return acc + res.totalCost;
  }, 0);

  const chartData = [
    { name: 'Invest. Total', valor: global.investment, color: '#94a3b8' },
    { name: 'Capital Recuperado', valor: realized.investmentReturned, color: '#3b82f6' },
    { name: 'Lucro Real', valor: realized.actualProfit, color: '#10b981' },
    { name: 'Capital Parado', valor: inStockInvestment, color: '#f43f5e' },
  ];

  if (products.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
        <i className="fa-solid fa-chart-line text-slate-200 text-5xl mb-4"></i>
        <h2 className="text-slate-400 font-bold">Sem dados para consolidar</h2>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      
      {/* SEÇÃO REALIZADO (O que já aconteceu) */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-6 bg-emerald-500 rounded-full"></div>
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Resultados Realizados (Vendas Concluídas)</h3>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <SummaryCard label="Capital Recuperado" value={realized.investmentReturned} color="text-blue-600" />
          <SummaryCard label="Receita Gerada" value={realized.revenueGenerated} color="text-emerald-600" />
          <SummaryCard label="Lucro Real no Bolso" value={realized.actualProfit} color="text-emerald-700" isHighlight />
        </div>
      </section>

      {/* SEÇÃO ESTOQUE E POTENCIAL */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-6 bg-slate-400 rounded-full"></div>
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Estoque e Capital Parado</h3>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <SummaryCard label="Investimento em Estoque" value={inStockInvestment} color="text-slate-600" description="Capital aguardando venda" />
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex-1">
               <h4 className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest">Saúde Financeira do Fluxo</h4>
               <div className="h-48">
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 700 }} />
                      <YAxis hide />
                      <Tooltip 
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        formatter={(value: number) => `£ ${value.toLocaleString('en-GB', { minimumFractionDigits: 2 })}`}
                      />
                      <Bar dataKey="valor" radius={[6, 6, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                 </ResponsiveContainer>
               </div>
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-6 bg-yellow-500 rounded-full"></div>
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Potencial Geral (Se 100% Vendido)</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <SummaryCard label="Investimento Total (PDF)" value={global.investment} color="text-slate-800" />
            <SummaryCard label="Total de Taxas (PDF)" value={global.taxes} color="text-rose-500" />
            <SummaryCard label="Faturamento Previsto" value={global.revenue} color="text-yellow-600" />
            <SummaryCard label="Lucro Potencial Total" value={global.profit} color="text-emerald-600" />
          </div>
        </section>
      </div>
    </div>
  );
};

const SummaryCard = ({ label, value, color, isCurrency = true, isHighlight = false, description = "" }: any) => (
  <div className={`bg-white p-5 rounded-3xl border border-slate-100 shadow-sm transition-all ${isHighlight ? 'ring-2 ring-emerald-100' : ''}`}>
    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-1">{label}</p>
    <p className={`text-xl font-black ${color}`}>
      {isCurrency ? `£ ${Number(value).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : value}
    </p>
    {description && <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase tracking-tight">{description}</p>}
  </div>
);

export default ConsolidatedDashboard;
