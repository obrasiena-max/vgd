
import React, { useState, useMemo, useEffect } from 'react';
import { ProductCosts, calculateProductResults, OrderStatus } from './types';
import CalculatorForm from './components/CalculatorForm';
import SpreadsheetView from './components/SpreadsheetView';
import ConsolidatedDashboard from './components/ConsolidatedDashboard';
import { getBusinessInsights } from './services/geminiService';

type View = 'add' | 'list' | 'summary';

const App: React.FC = () => {
  const [view, setView] = useState<View>('summary');
  const [products, setProducts] = useState<ProductCosts[]>(() => {
    const saved = localStorage.getItem('vgd_helmets_products');
    if (saved) return JSON.parse(saved);
    
    // Dados fiéis ao PDF para garantir os totais de Investimento (£ 2017.53) e Taxas (£ 123.14)
    const initialData: ProductCosts[] = [
      { id: '1', name: 'AGV carbon (KTMBROS2)', reference: 'KTMBROS2', description: '61 - 62 cm black visor', unitCost: 147.74, quantity: 1, totalOrderValue: 147.74, shippingOut: 36.00, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 40, salePrice: 273.96, status: 'vendido', createdAt: Date.now() - 13000 },
      { id: '2', name: 'AGV shiny forged carbon', reference: 'SHINY-RED', description: '59 - 60 cm visor - red with yellow', unitCost: 147.74, quantity: 1, totalOrderValue: 147.74, shippingOut: 38.86, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 40, salePrice: 278.22, status: 'a_venda', createdAt: Date.now() - 12000 },
      { id: '3', name: 'AGV Grafite', reference: 'GRAFITE', description: '57 - 58 cm black visor', unitCost: 93.20, quantity: 1, totalOrderValue: 93.20, shippingOut: 40.35, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 80, salePrice: 256.02, status: 'vendido', createdAt: Date.now() - 11000 },
      { id: '4', name: 'AGV Rossi Yellow', reference: 'ROSSI-CY', description: '59 - 60 cm visor ciano', unitCost: 93.20, quantity: 1, totalOrderValue: 93.20, shippingOut: 40.00, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 60, salePrice: 226.97, status: 'a_venda', createdAt: Date.now() - 10000 },
      { id: '5', name: 'AGV Rossi Yellow', reference: 'ROSSI-CY2', description: '61 - 62 cm visor ciano', unitCost: 93.20, quantity: 1, totalOrderValue: 93.20, shippingOut: 39.15, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 60, salePrice: 225.52, status: 'importando', createdAt: Date.now() - 9000 },
      { id: '6', name: 'AGV carbon', reference: 'CARB-59', description: '59 - 60 cm black visor', unitCost: 83.70, quantity: 1, totalOrderValue: 83.70, shippingOut: 33.00, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 40, salePrice: 174.00, status: 'vendido', createdAt: Date.now() - 8000 },
      { id: '7', name: 'Arai Rx7x carbon', reference: 'ARAI-7X', description: '59 - 60 cm black visor', unitCost: 106.47, quantity: 1, totalOrderValue: 106.47, shippingOut: 32.44, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 70, salePrice: 251.50, status: 'a_venda', createdAt: Date.now() - 7000 },
      { id: '8', name: 'AGV matta carbon', reference: 'MATTA', description: '59 - 60 cm black visor', unitCost: 147.74, quantity: 1, totalOrderValue: 147.74, shippingOut: 34.36, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 40, salePrice: 271.51, status: 'vendido', createdAt: Date.now() - 6000 },
      { id: '9', name: 'Shoei 15 carbon', reference: 'SHOEI-15', description: '59 - 60 cm black visor', unitCost: 159.86, quantity: 1, totalOrderValue: 159.86, shippingOut: 38.58, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 40, salePrice: 295.87, status: 'a_venda', createdAt: Date.now() - 5000 },
      { id: '10', name: 'AGV carbon', reference: 'CARB-56-1', description: '56 - 57 CM black visor', unitCost: 83.70, quantity: 1, totalOrderValue: 83.70, shippingOut: 38.50, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 100, salePrice: 260.29, status: 'a_venda', createdAt: Date.now() - 4000 },
      { id: '11', name: 'AGV carbon', reference: 'CARB-56-2', description: '56 - 57 CM black visor', unitCost: 83.70, quantity: 1, totalOrderValue: 83.70, shippingOut: 38.50, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 100, salePrice: 260.29, status: 'importando', createdAt: Date.now() - 3000 },
      { id: '12', name: 'AGV carbon', reference: 'CARB-60-1', description: '59 - 60 CM black visor', unitCost: 83.70, quantity: 1, totalOrderValue: 83.70, shippingOut: 38.50, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 100, salePrice: 260.29, status: 'a_venda', createdAt: Date.now() - 2000 },
      { id: '13', name: 'AGV carbon', reference: 'CARB-60-2', description: '59 - 60 CM black visor', unitCost: 83.70, quantity: 1, totalOrderValue: 83.70, shippingOut: 38.50, taxPercentage: 6.5, fixedCosts: 0, expectedMargin: 100, salePrice: 260.29, status: 'a_venda', createdAt: Date.now() - 1000 }
    ];
    return initialData; 
  });

  const [currentCost, setCurrentCost] = useState<ProductCosts>({
    id: Date.now().toString(),
    reference: 'REF-' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
    name: '',
    description: '',
    unitCost: 0,
    quantity: 1,
    totalOrderValue: 0,
    shippingOut: 0,
    taxPercentage: 6.5,
    fixedCosts: 0,
    expectedMargin: 40,
    salePrice: 0,
    status: 'a_venda',
    createdAt: Date.now()
  });

  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    localStorage.setItem('vgd_helmets_products', JSON.stringify(products));
  }, [products]);

  const handleCostChange = (updates: Partial<ProductCosts>) => {
    setCurrentCost(prev => ({ ...prev, ...updates }));
  };

  const handleSaveProduct = () => {
    if (!currentCost.name) {
      alert("Por favor, preencha o nome do produto.");
      return;
    }
    setProducts(prev => [
      { ...currentCost, id: Date.now().toString(), createdAt: Date.now() },
      ...prev
    ]);
    
    setCurrentCost({
      id: Date.now().toString(),
      reference: 'REF-' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
      name: '',
      description: '',
      unitCost: 0,
      quantity: 1,
      totalOrderValue: 0,
      shippingOut: 0,
      taxPercentage: 6.5,
      fixedCosts: 0,
      expectedMargin: 40,
      salePrice: 0,
      status: 'a_venda',
      createdAt: Date.now()
    });
    
    setView('list');
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm("Remover este produto da base de dados?")) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleClearAll = () => {
    if (confirm("ATENÇÃO: Isso irá apagar TODOS os produtos cadastrados. Deseja continuar?")) {
      setProducts([]);
    }
  };

  const handleUpdateProductSalePrice = (id: string, newPrice: number) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, salePrice: newPrice } : p));
  };

  const handleUpdateProductStatus = (id: string, status: OrderStatus) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, status } : p));
  };

  const results = useMemo(() => calculateProductResults(currentCost), [currentCost]);

  const handleAIAnalysis = async () => {
    if (!currentCost.name) {
      alert("Defina um produto para análise.");
      return;
    }
    setIsAnalyzing(true);
    setAiAnalysis(null);
    try {
      const insight = await getBusinessInsights(currentCost, results);
      setAiAnalysis(insight);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 lg:pb-12 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="h-24 flex items-center justify-between">
            <div className="flex flex-col items-center group cursor-pointer" onClick={() => setView('summary')}>
              <div className="bg-yellow-400 px-4 py-1.5 flex items-center justify-center transition-transform group-hover:scale-105">
                <span className="text-slate-900 font-black text-3xl tracking-tighter leading-none">VGD</span>
              </div>
              <span className="text-yellow-500 font-black text-[9px] tracking-[0.3em] mt-1 uppercase">Helmets</span>
            </div>

            <nav className="hidden lg:flex bg-slate-100 p-1 rounded-2xl">
              <NavBtn active={view === 'summary'} onClick={() => setView('summary')} icon="fa-chart-pie" label="Resumo Financeiro" />
              <NavBtn active={view === 'list'} onClick={() => setView('list')} icon="fa-boxes-stacked" label="Tabela Completa" />
              <NavBtn active={view === 'add'} onClick={() => setView('add')} icon="fa-plus-circle" label="Novo Cadastro" />
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-8">
        {view === 'summary' && <ConsolidatedDashboard products={products} />}
        
        {view === 'list' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
               <h2 className="text-xl font-black text-slate-800">Tabela de Precificação</h2>
               <div className="flex gap-4">
                 {products.length > 0 && (
                   <button 
                     onClick={handleClearAll} 
                     className="text-rose-500 font-bold text-sm hover:text-rose-700 transition-colors flex items-center gap-1"
                   >
                     <i className="fa-solid fa-trash-sweep"></i> Limpar Tudo
                   </button>
                 )}
                 <button onClick={() => setView('add')} className="text-yellow-600 font-bold text-sm">+ Novo Produto</button>
               </div>
            </div>
            <SpreadsheetView 
              products={products} 
              onDelete={handleDeleteProduct} 
              onUpdateSalePrice={handleUpdateProductSalePrice}
              onUpdateStatus={handleUpdateProductStatus}
            />
          </div>
        )}

        {view === 'add' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="lg:col-span-5 space-y-6">
              <CalculatorForm costs={currentCost} onChange={handleCostChange} />
              <div className="flex gap-3">
                <button
                  onClick={handleSaveProduct}
                  className="flex-1 bg-yellow-400 text-slate-900 py-4 rounded-2xl font-black shadow-xl shadow-yellow-100 hover:bg-yellow-500 transition-all"
                >
                  Confirmar Cadastro
                </button>
                <button
                  onClick={handleAIAnalysis}
                  disabled={isAnalyzing}
                  className="bg-slate-900 text-white px-6 rounded-2xl flex items-center justify-center disabled:opacity-50"
                >
                  {isAnalyzing ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-wand-magic-sparkles text-yellow-400"></i>}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
               <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <h3 className="text-xs font-black text-slate-400 uppercase mb-4 tracking-widest">Simulação em Tempo Real</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <MiniStat label="Custo Total (Investido)" value={`£ ${results.totalCost.toFixed(2)}`} />
                    <MiniStat label="Margem de Lucro Real" value={`${results.currentMargin.toFixed(1)}%`} />
                    <MiniStat label="Taxas Calculadas" value={`£ ${results.totalTax.toFixed(2)}`} />
                    <MiniStat label="Venda Sugerida (£)" value={`£ ${results.suggestedPrice.toFixed(2)}`} color="text-yellow-600" />
                  </div>
               </div>

               {aiAnalysis && (
                 <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-2xl relative overflow-hidden group">
                    <i className="fa-solid fa-brain absolute -right-4 -bottom-4 text-white/5 text-9xl"></i>
                    <h3 className="text-lg font-black mb-4 flex items-center gap-2">
                      <i className="fa-solid fa-robot text-yellow-400"></i> Consultoria VGD
                    </h3>
                    <div className="prose prose-invert prose-sm max-w-none opacity-90 leading-relaxed whitespace-pre-wrap">{aiAnalysis}</div>
                 </div>
               )}
            </div>
          </div>
        )}
      </main>

      <footer className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-8 py-3 z-50 flex justify-between items-center shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
        <MobileNavBtn active={view === 'summary'} onClick={() => setView('summary')} icon="fa-chart-pie" />
        <MobileNavBtn active={view === 'list'} onClick={() => setView('list')} icon="fa-boxes-stacked" />
        <MobileNavBtn active={view === 'add'} onClick={() => setView('add')} icon="fa-circle-plus" />
      </footer>
    </div>
  );
};

const NavBtn = ({ active, onClick, icon, label }: any) => (
  <button onClick={onClick} className={`px-5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${active ? 'bg-white shadow-sm text-yellow-600' : 'text-slate-400 hover:text-slate-600'}`}>
    <i className={`fa-solid ${icon}`}></i> {label}
  </button>
);

const MobileNavBtn = ({ active, onClick, icon }: any) => (
  <button onClick={onClick} className={`text-2xl transition-all ${active ? 'text-yellow-500 scale-125' : 'text-slate-300'}`}>
    <i className={`fa-solid ${icon}`}></i>
  </button>
);

const MiniStat = ({ label, value, color = "text-slate-700" }: any) => (
  <div className="bg-slate-50 p-4 rounded-2xl">
    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">{label}</p>
    <p className={`text-lg font-black ${color}`}>{value}</p>
  </div>
);

export default App;
