import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from "recharts";
import { Calculator, Receipt, AlertCircle, Users } from "lucide-react";

interface TaxBracket {
  min: number;
  max: number;
  rate: number;
  deduction: number;
  description: string;
}

interface CalculationResult {
  grossSalary: number;
  dependents: number;
  dependentDeduction: number;
  taxableBase: number;
  irrfTax: number;
  netSalary: number;
  applicableBracket: TaxBracket;
  chartData: Array<{
    bracket: string;
    taxWithDeduction: number;
    taxWithoutDeduction: number;
    isApplicable: boolean;
  }>;
  allBracketsData: Array<{
    salary: number;
    taxWithDeduction: number;
    taxWithoutDeduction: number;
  }>;
}

export function IRRFCalculator() {
  // Suppress Recharts defaultProps warning (library-level issue, not breaking functionality)
  useEffect(() => {
    const originalError = console.error;
    console.error = (...args: any[]) => {
      if (
        args[0]?.includes?.("defaultProps") &&
        (args[0]?.includes?.("XAxis") || args[0]?.includes?.("YAxis"))
      ) {
        return;
      }
      originalError(...args);
    };
    return () => {
      console.error = originalError;
    };
  }, []);

  const [formData, setFormData] = useState({
    grossSalary: "",
    dependents: ""
  });
  
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 2025 IRRF tax brackets (valores de referência)
  const taxBrackets: TaxBracket[] = [
    { min: 0, max: 2259.20, rate: 0, deduction: 0, description: "Isento" },
    { min: 2259.21, max: 2826.65, rate: 0.075, deduction: 169.44, description: "7,5%" },
    { min: 2826.66, max: 3751.05, rate: 0.15, deduction: 381.44, description: "15%" },
    { min: 3751.06, max: 4664.68, rate: 0.225, deduction: 662.77, description: "22,5%" },
    { min: 4664.69, max: Infinity, rate: 0.275, deduction: 896.00, description: "27,5%" }
  ];

  const DEPENDENT_DEDUCTION = 189.59; // Dedução por dependente em 2025

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.grossSalary || parseFloat(formData.grossSalary) <= 0) {
      newErrors.grossSalary = "Salário bruto deve ser maior que zero";
    }
    
    if (!formData.dependents || parseInt(formData.dependents) < 0) {
      newErrors.dependents = "Número de dependentes deve ser maior ou igual a zero";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateIRRF = (salary: number, dependents: number) => {
    const dependentDeduction = dependents * DEPENDENT_DEDUCTION;
    const taxableBase = Math.max(0, salary - dependentDeduction);
    
    // Find applicable tax bracket
    const applicableBracket = taxBrackets.find(bracket => 
      taxableBase >= bracket.min && taxableBase <= bracket.max
    ) || taxBrackets[0];
    
    // Calculate IRRF
    const irrfTax = Math.max(0, (taxableBase * applicableBracket.rate) - applicableBracket.deduction);
    
    return {
      dependentDeduction,
      taxableBase,
      irrfTax,
      applicableBracket
    };
  };

  const calculateTax = () => {
    if (!validateForm()) return;

    const grossSalary = parseFloat(formData.grossSalary);
    const dependents = parseInt(formData.dependents);

    const calculation = calculateIRRF(grossSalary, dependents);
    const netSalary = grossSalary - calculation.irrfTax;

    // Chart data for tax brackets comparison
    const chartData = taxBrackets.map(bracket => {
      const taxWithDeduction = calculateIRRF(grossSalary, dependents).irrfTax;
      const taxWithoutDeduction = calculateIRRF(grossSalary, 0).irrfTax;
      
      return {
        bracket: bracket.description,
        taxWithDeduction: bracket === calculation.applicableBracket ? taxWithDeduction : 0,
        taxWithoutDeduction: bracket === calculation.applicableBracket ? taxWithoutDeduction : 0,
        isApplicable: bracket === calculation.applicableBracket
      };
    });

    // Evolution chart data
    const allBracketsData = [];
    for (let salary = 1000; salary <= 15000; salary += 500) {
      const withDeduction = calculateIRRF(salary, dependents).irrfTax;
      const withoutDeduction = calculateIRRF(salary, 0).irrfTax;
      
      allBracketsData.push({
        salary,
        taxWithDeduction: withDeduction,
        taxWithoutDeduction: withoutDeduction
      });
    }

    setResult({
      grossSalary,
      dependents,
      dependentDeduction: calculation.dependentDeduction,
      taxableBase: calculation.taxableBase,
      irrfTax: calculation.irrfTax,
      netSalary,
      applicableBracket: calculation.applicableBracket,
      chartData,
      allBracketsData
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Tax Brackets Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg text-blue-900 flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Tabela IRRF 2025
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {taxBrackets.map((bracket, index) => (
              <div key={index} className="bg-white rounded-lg p-3 border border-blue-200">
                <div className="text-sm font-medium text-blue-800">
                  {bracket.min === 0 ? "Até " : "De "}
                  {formatCurrency(bracket.min)}
                  {bracket.max !== Infinity ? ` até ${formatCurrency(bracket.max)}` : " em diante"}
                </div>
                <div className="text-lg font-bold text-blue-900">
                  {bracket.description}
                </div>
                {bracket.deduction > 0 && (
                  <div className="text-xs text-blue-600">
                    Dedução: {formatCurrency(bracket.deduction)}
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className="text-sm text-blue-700 mt-3">
            <Users className="h-4 w-4 inline mr-1" />
            Dedução por dependente: {formatCurrency(DEPENDENT_DEDUCTION)}
          </p>
        </CardContent>
      </Card>

      {/* Input Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="grossSalary" className="text-sm font-medium">
              Salário Bruto (R$)
            </Label>
            <Input
              id="grossSalary"
              type="number"
              step="0.01"
              placeholder="Ex: 5000.00"
              value={formData.grossSalary}
              onChange={(e) => setFormData({ ...formData, grossSalary: e.target.value })}
              className={errors.grossSalary ? "border-red-500" : ""}
            />
            {errors.grossSalary && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {errors.grossSalary}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="dependents" className="text-sm font-medium">
              Número de Dependentes
            </Label>
            <Input
              id="dependents"
              type="number"
              min="0"
              placeholder="Ex: 2"
              value={formData.dependents}
              onChange={(e) => setFormData({ ...formData, dependents: e.target.value })}
              className={errors.dependents ? "border-red-500" : ""}
            />
            {errors.dependents && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {errors.dependents}
              </p>
            )}
          </div>
        </div>
      </div>

      <Button
        onClick={calculateTax}
        className="w-full bg-emerald-600 hover:bg-emerald-700"
        size="lg"
      >
        <Calculator className="h-5 w-5 mr-2" />
        Calcular IRRF
      </Button>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-green-50 border-green-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-green-700">
                  Salário Bruto
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-green-900">
                  {formatCurrency(result.grossSalary)}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-blue-50 border-blue-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-blue-700">
                  Base de Cálculo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-blue-900">
                  {formatCurrency(result.taxableBase)}
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  Dedução dependentes: {formatCurrency(result.dependentDeduction)}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-red-50 border-red-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-red-700">
                  IRRF a Recolher
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-red-900">
                  {formatCurrency(result.irrfTax)}
                </p>
                <p className="text-xs text-red-600 mt-1">
                  Faixa: {result.applicableBracket.description}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-emerald-50 border-emerald-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-emerald-700">
                  Salário Líquido
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-emerald-900">
                  {formatCurrency(result.netSalary)}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Current Calculation Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  IRRF por Faixa - Seu Salário
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="bracket" />
                      <YAxis tickFormatter={(value) => formatCurrency(value)} />
                      <Tooltip 
                        formatter={(value: number, name: string) => [
                          formatCurrency(value),
                          name === 'taxWithDeduction' ? 'Com Dependentes' : 'Sem Dependentes'
                        ]}
                      />
                      <Legend />
                      <Bar 
                        dataKey="taxWithDeduction" 
                        fill="#dc2626" 
                        name="Com Dependentes"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar 
                        dataKey="taxWithoutDeduction" 
                        fill="#f97316" 
                        name="Sem Dependentes"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Evolution Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Evolução do IRRF por Salário
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.allBracketsData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="salary" 
                        tickFormatter={(value) => `R$ ${(value/1000).toFixed(0)}k`}
                      />
                      <YAxis tickFormatter={(value) => formatCurrency(value)} />
                      <Tooltip 
                        formatter={(value: number, name: string) => [
                          formatCurrency(value),
                          name === 'taxWithDeduction' ? 'Com Dependentes' : 'Sem Dependentes'
                        ]}
                        labelFormatter={(value) => `Salário: ${formatCurrency(value)}`}
                      />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="taxWithoutDeduction" 
                        stackId="1"
                        stroke="#f97316" 
                        fill="#f97316" 
                        fillOpacity={0.6}
                        name="Sem Dependentes"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="taxWithDeduction" 
                        stackId="2"
                        stroke="#dc2626" 
                        fill="#dc2626" 
                        fillOpacity={0.6}
                        name="Com Dependentes"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
