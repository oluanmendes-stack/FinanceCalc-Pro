import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calculator, TrendingUp, DollarSign, Grid, Zap } from "lucide-react";
import { InvestmentCalculator } from "@/components/InvestmentCalculator";
import { InvestmentWithDepositsCalculator } from "@/components/InvestmentWithDepositsCalculator";
import { IRRFCalculator } from "@/components/IRRFCalculator";
import { LinearEquationCalculator } from "@/components/LinearEquationCalculator";
import { BisectionMethodCalculator } from "@/components/BisectionMethodCalculator";

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-emerald-100 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 rounded-lg">
              <Calculator className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                FinanceCalc Pro
              </h1>
              <p className="text-sm text-gray-600">
                <span style={{ color: "rgb(107, 114, 128)", textAlign: "center" }}>
                  Desenvolvido por: Luan Mendes, Ester Giovanna, Pedro Henrique
                  e Pedro Santos Fonseca
                </span>
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Calculadoras Financeiras Avançadas
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Sistema completo para análise de investimentos e cálculos fiscais
            com visualizações gráficas e comparações com inflação (IPCA).
          </p>
        </div>

        <Tabs defaultValue="investment" className="w-full">
          <TabsList className="grid w-full grid-cols-5 max-w-5xl mx-auto mb-8">
            <TabsTrigger value="investment" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Juros Compostos</span>
              <span className="sm:hidden text-xs">Compostos</span>
            </TabsTrigger>
            <TabsTrigger value="deposits" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              <span className="hidden sm:inline">Com Aportes</span>
              <span className="sm:hidden text-xs">Aportes</span>
            </TabsTrigger>
            <TabsTrigger value="irrf" className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              <span className="hidden sm:inline">IRRF</span>
              <span className="sm:hidden text-xs">IRRF</span>
            </TabsTrigger>
            <TabsTrigger value="linear" className="flex items-center gap-2">
              <Grid className="h-4 w-4" />
              <span className="hidden sm:inline">Reta</span>
              <span className="sm:hidden text-xs">Reta</span>
            </TabsTrigger>
            <TabsTrigger value="bisection" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Bisseção</span>
              <span className="sm:hidden text-xs">Biss.</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="investment">
            <Card className="max-w-6xl mx-auto bg-white/80 backdrop-blur-sm border-emerald-200">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl text-gray-900 flex items-center justify-center gap-2">
                  <TrendingUp className="h-6 w-6 text-emerald-600" />
                  Análise de Investimentos - Juros Compostos
                </CardTitle>
                <p className="text-gray-600">
                  Calcule o montante final usando a fórmula: M = C · (1 + i)^t
                </p>
              </CardHeader>
              <CardContent>
                <InvestmentCalculator />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="deposits">
            <Card className="max-w-6xl mx-auto bg-white/80 backdrop-blur-sm border-emerald-200">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl text-gray-900 flex items-center justify-center gap-2">
                  <DollarSign className="h-6 w-6 text-emerald-600" />
                  Investimentos com Aportes Periódicos
                </CardTitle>
                <p className="text-gray-600">
                  Calcule considerando aportes regulares: M = C · (1 + i)^t +
                  Aporte · [(1 + i)^t - 1] / i
                </p>
              </CardHeader>
              <CardContent>
                <InvestmentWithDepositsCalculator />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="irrf">
            <Card className="max-w-6xl mx-auto bg-white/80 backdrop-blur-sm border-emerald-200">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl text-gray-900 flex items-center justify-center gap-2">
                  <Calculator className="h-6 w-6 text-emerald-600" />
                  Imposto de Renda Retido na Fonte (IRRF)
                </CardTitle>
                <p className="text-gray-600">
                  Calcule o IRRF sobre salário com deduções por dependentes
                </p>
              </CardHeader>
              <CardContent>
                <IRRFCalculator />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="linear">
            <Card className="max-w-6xl mx-auto bg-white/80 backdrop-blur-sm border-emerald-200">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl text-gray-900 flex items-center justify-center gap-2">
                  <Grid className="h-6 w-6 text-emerald-600" />
                  Equação da Reta
                </CardTitle>
                <p className="text-gray-600">
                  Determine a equação de uma reta a partir de dois pontos
                </p>
              </CardHeader>
              <CardContent>
                <LinearEquationCalculator />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bisection">
            <Card className="max-w-6xl mx-auto bg-white/80 backdrop-blur-sm border-emerald-200">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl text-gray-900 flex items-center justify-center gap-2">
                  <Zap className="h-6 w-6 text-emerald-600" />
                  Cálculo de Raiz pelo Método da Bisseção
                </CardTitle>
                <p className="text-gray-600">
                  Encontre as raízes de uma função usando o método da bisseção
                </p>
              </CardHeader>
              <CardContent>
                <BisectionMethodCalculator />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-emerald-100 mt-16">
        <div className="container mx-auto px-4 py-6 text-center">
          <p className="text-gray-600">
            FinanceCalc Pro - Sistema de Análise Financeira © 2025
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Desenvolvido por: Luan Mendes, Ester Giovanna, Pedro Henrique e Pedro
            Santos Fonseca
          </p>
        </div>
      </footer>
    </div>
  );
}
