
import { GoogleGenAI } from "@google/genai";
import { ProductCosts, CalculationResult } from "../types";

export const getBusinessInsights = async (costs: ProductCosts, results: CalculationResult): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Aja como um consultor financeiro sênior especializado em e-commerce de capacetes.
    Analise a estrutura de custos para o produto "${costs.name}" (Referência: ${costs.reference}).

    REGRA DE CÁLCULO APLICADA (CONFORME SOLICITADO):
    - Imposto de ${costs.taxPercentage}% aplicado sobre a SOMA do Custo Unitário (£ ${costs.unitCost}) e Frete de Saída (£ ${costs.shippingOut}).
    
    DADOS DO NEGÓCIO:
    - Custo Unitário: £ ${costs.unitCost}
    - Frete de Saída: £ ${costs.shippingOut}
    - Imposto Calculado: £ ${results.totalTax.toFixed(2)}
    - Custo Total Acumulado: £ ${results.totalCost.toFixed(2)}
    - Preço de Venda Praticado: £ ${costs.salePrice}
    - Lucro Líquido Final: £ ${results.netProfit.toFixed(2)}
    - Margem Atual: ${results.currentMargin.toFixed(2)}%
    - Markup Desejado: ${costs.expectedMargin}%

    POR FAVOR, RESPONDA EM PORTUGUÊS:
    1. Diagnóstico: Com a taxa incidindo sobre custo+frete, a operação é saudável? 
    2. Análise de Viabilidade: O lucro de £ ${results.netProfit.toFixed(2)} justifica o investimento?
    3. Recomendação: Para atingir o markup de ${costs.expectedMargin}%, o preço sugerido é £ ${results.suggestedPrice.toFixed(2)}. Como o mercado reagiria?
    4. Dica Estratégica VGD: Como otimizar o frete para melhorar a margem deste capacete específico?

    Seja direto, técnico e profissional. Use Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.6,
      }
    });

    return response.text || "Erro ao gerar insights.";
  } catch (error) {
    console.error("Erro Gemini:", error);
    return "Ocorreu um erro na análise de IA.";
  }
};
