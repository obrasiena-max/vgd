
import React from 'react';
import { ProductCosts, calculateProductResults, OrderStatus } from '../types';

interface SpreadsheetViewProps {
  products: ProductCosts[];
  onDelete: (id: string) => void;
  onUpdateSalePrice: (id: string, newPrice: number) => void;
  onUpdateStatus: (id: string, status: OrderStatus) => void;
}

const statusConfig: Record<OrderStatus, { label: string; classes: string }> = {
  a_venda: { label: 'À Venda', classes: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  importando: { label: 'Importando', classes: 'bg-purple-100 text-purple-700 border-purple-200' },
  vendido: { label: 'Vendido', classes: 'bg-slate-100 text-slate-600 border-slate-200' },
  enviando: { label: 'Enviando', classes: 'bg-blue-100 text-blue-700 border-blue-200' },
  entregue: { label: 'Finalizado', classes: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  cancelado: { label: 'Cancelado', classes: 'bg-rose-100 text-rose-700 border-rose-200' },
};

const SpreadsheetView: React.FC<SpreadsheetViewProps> = ({ products, onDelete, onUpdateSalePrice, onUpdateStatus }) => {
  if (products.length === 0) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-200 text-center">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fa-solid fa-table-list text-slate-300 text-2xl"></i>
        </div>
        <h3 className="text-slate-600 font-bold">Nenhum registro encontrado</h3>
        <p className="text-slate-400 text-sm">Preencha o formulário e salve para ver a planilha preenchida.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1100px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider">Ref / Produto</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider">Status</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider text-right">Custo Un.</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider text-right">Frete Un.</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider text-right">Taxas (PDF)</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider text-right min-w-[150px]">Venda Real (£)</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider text-right">Lucro Líquido</th>
              <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-wider text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {products.map((product) => {
              const res = calculateProductResults(product);
              const status = statusConfig[product.status];
              
              return (
                <tr key={product.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-800 text-sm">{product.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono uppercase tracking-tighter">{product.reference} | {product.description}</div>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={product.status}
                      onChange={(e) => onUpdateStatus(product.id, e.target.value as OrderStatus)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border cursor-pointer focus:ring-2 focus:ring-yellow-400 outline-none transition-all ${status.classes}`}
                    >
                      {Object.keys(statusConfig).map((s) => (
                        <option key={s} value={s}>{statusConfig[s as OrderStatus].label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-slate-600 text-sm">
                    £ {product.unitCost.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-slate-600 text-sm">
                    £ {product.shippingOut.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-right text-rose-500 font-bold text-sm">
                    £ {res.totalTax.toFixed(2)}
                    <div className="text-[8px] uppercase tracking-tighter opacity-70">({product.taxPercentage}% s/ Custo+F)</div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="relative inline-block">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">£</span>
                      <input 
                        type="number"
                        value={product.salePrice === 0 ? "" : product.salePrice}
                        onChange={(e) => onUpdateSalePrice(product.id, parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                        className="w-24 text-right pl-6 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-black text-yellow-600 focus:bg-white focus:ring-2 focus:ring-yellow-400 transition-all outline-none"
                      />
                    </div>
                  </td>
                  <td className={`px-6 py-4 text-right font-black text-sm ${res.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    £ {res.netProfit.toFixed(2)}
                    <span className="block text-[9px] opacity-60 font-bold uppercase tracking-tighter">{res.currentMargin.toFixed(1)}% MARGEM</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => onDelete(product.id)}
                      className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                      title="Excluir"
                    >
                      <i className="fa-solid fa-trash-can text-xs"></i>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SpreadsheetView;
