
export type OrderStatus = 'importando' | 'a_venda' | 'vendido' | 'enviando' | 'cancelado' | 'entregue';

export interface ProductCosts {
  id: string;
  name: string;
  reference: string;
  description: string;
  unitCost: number;
  quantity: number;
  totalOrderValue: number;
  shippingOut: number;
  taxPercentage: number;
  fixedCosts: number;
  expectedMargin: number;
  salePrice: number;
  status: OrderStatus;
  createdAt: number;
}

export interface CalculationResult {
  taxOnProduct: number;
  taxOnShipping: number;
  totalTax: number;
  totalCost: number;
  netProfit: number;
  currentMargin: number;
  suggestedPrice: number;
  payout: number;
  breakdown: {
    unit: number;
    taxes: number;
    shipping: number;
    fixed: number;
  };
}

export interface BusinessSummary {
  totalRevenue: number;
  totalInvestment: number;
  totalTaxes: number;
  totalNetProfit: number;
  averageMargin: number;
  totalProducts: number;
}

export const calculateProductResults = (costs: ProductCosts): CalculationResult => {
  // Conforme o PDF do usuário: Taxa do cartão é aplicada sobre (Custo Unitário + Frete de Saída)
  const baseForTax = costs.unitCost + costs.shippingOut;
  const totalTax = Math.round((baseForTax * costs.taxPercentage / 100) * 100) / 100;
  
  const taxOnProduct = (costs.unitCost * costs.taxPercentage) / 100;
  const taxOnShipping = (costs.shippingOut * costs.taxPercentage) / 100;

  // Custo Total por Produto = Custo Unitário + Taxa do Cartão + Custo de Embalagens + Frete de Saída
  // Note: fixedCosts aqui representa "Custo de Embalagens" da planilha
  const totalCost = costs.unitCost + totalTax + costs.fixedCosts + costs.shippingOut;
  
  // Lucro Líquido = Preço de Venda Praticado - Custo Total
  const netProfit = costs.salePrice - totalCost;
  
  // Margem Real % sobre o Custo (conforme markup da planilha)
  // Se o usuário quer margem sobre venda: (Lucro / Venda)
  // Se o usuário quer markup (como no PDF): (Venda / Custo Total) - 1
  const currentMargin = totalCost > 0 ? ((costs.salePrice / totalCost) - 1) * 100 : 0;

  // Preço de venda sugerido (Markup) = Custo Total * (1 + Margem Esperada / 100)
  const suggestedPrice = totalCost * (1 + (costs.expectedMargin / 100));

  return {
    taxOnProduct,
    taxOnShipping,
    totalTax,
    totalCost,
    netProfit,
    currentMargin,
    suggestedPrice,
    payout: costs.salePrice - totalTax - costs.shippingOut,
    breakdown: {
      unit: costs.unitCost,
      taxes: totalTax,
      shipping: costs.shippingOut,
      fixed: costs.fixedCosts
    }
  };
};
