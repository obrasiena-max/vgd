
import React from 'react';
import { ProductCosts, OrderStatus } from '../types';

interface CalculatorFormProps {
  costs: ProductCosts;
  onChange: (updates: Partial<ProductCosts>) => void;
}

const statusOptions: { value: OrderStatus; label: string; color: string }[] = [
  { value: 'a_venda', label: 'À Venda', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'importando', label: 'Importando', color: 'bg-purple-100 text-purple-700' },
  { value: 'vendido', label: 'Vendido', color: 'bg-slate-100 text-slate-600' },
  { value: 'enviando', label: 'Enviando', color: 'bg-blue-100 text-blue-700' },
  { value: 'entregue', label: 'Finalizado', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'cancelado', label: 'Cancelado', color: 'bg-rose-100 text-rose-700' },
];

const InputGroup: React.FC<{ 
  label: string; 
  name: string; 
  icon: string; 
  value: any; 
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string; 
  suffix?: string 
}> = ({ label, name, icon, value, onChange, type = "number", suffix = "" }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</label>
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
        <i className={`fa-solid ${icon} text-sm`}></i>
      </div>
      <input
        type={type}
        name={name}
        value={value === 0 ? "" : value}
        onChange={onChange}
        placeholder="0.00"
        className="block w-full pl-10 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-yellow-400 focus:bg-white transition-all text-slate-700 font-medium outline-none"
      />
      {suffix && (
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 text-xs font-bold">
          {suffix}
        </div>
      )}
    </div>
  </div>
);

const CalculatorForm: React.FC<CalculatorFormProps> = ({ costs, onChange }) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'number') {
      if (value === "") {
        onChange({ [name]: 0 });
      } else {
        const parsed = parseFloat(value.replace(',', '.'));
        onChange({ [name]: isNaN(parsed) ? 0 : parsed });
      }
    } else {
      onChange({ [name]: value });
    }
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
          <i className="fa-solid fa-plus-circle text-yellow-500"></i>
          Novo Produto
        </h2>
        <select
          name="status"
          value={costs.status}
          onChange={handleInputChange}
          className={`text-[10px] font-black px-3 py-1.5 rounded-full border-none ring-1 ring-slate-200 uppercase tracking-tighter cursor-pointer ${statusOptions.find(s => s.value === costs.status)?.color}`}
        >
          {statusOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <InputGroup label="Referência / SKU" name="reference" icon="fa-barcode" type="text" value={costs.reference} onChange={handleInputChange as any} />
        <InputGroup label="Nome do Produto" name="name" icon="fa-tag" type="text" value={costs.name} onChange={handleInputChange as any} />
        
        <div className="col-span-full">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Descrição</label>
          <textarea
            name="description"
            value={costs.description}
            onChange={handleInputChange}
            rows={2}
            className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-yellow-400 focus:bg-white transition-all text-slate-700 font-medium text-sm outline-none"
            placeholder="Ex: Cor, tamanho, detalhes técnicos..."
          />
        </div>

        <div className="col-span-full grid grid-cols-2 gap-5 pt-2">
          <InputGroup label="Custo Unitário" name="unitCost" icon="fa-box-open" suffix="£" value={costs.unitCost} onChange={handleInputChange as any} />
          <InputGroup label="Taxas" name="taxPercentage" icon="fa-percent" suffix="%" value={costs.taxPercentage} onChange={handleInputChange as any} />
        </div>

        <div className="col-span-full grid grid-cols-2 gap-5">
          <InputGroup label="Frete de Saída" name="shippingOut" icon="fa-truck-fast" suffix="£" value={costs.shippingOut} onChange={handleInputChange as any} />
          <InputGroup label="Markup Desejado" name="expectedMargin" icon="fa-chart-line" suffix="%" value={costs.expectedMargin} onChange={handleInputChange as any} />
        </div>

        <div className="col-span-full border-t border-slate-100 pt-4">
          <InputGroup label="Valor de Venda (Planejado)" name="salePrice" icon="fa-hand-holding-dollar" suffix="£" value={costs.salePrice} onChange={handleInputChange as any} />
        </div>
      </div>
    </div>
  );
};

export default CalculatorForm;
