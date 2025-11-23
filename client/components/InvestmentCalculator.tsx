import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Calculator, TrendingUp, AlertCircle } from "lucide-react";

interface CalculationResult {
  finalAmountInvestment: number;
  finalAmountIPCA: number;
  difference: number;
  chartData: Array<{
    period: number;
    investment: number;
    ipca: number;
  }>;
}

export function InvestmentCalculator() {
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
    initialCapital: "",
    applicationTime: "",
    applicationRate: "",
    ipcaRate: "",
  });

  const [result, setResult] = useState<CalculationResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.initialCapital || parseFloat(formData.initialCapital) <= 0) {
      newErrors.initialCapital = "Capital inicial deve ser maior que zero";
    }

    if (
      !formData.applicationTime ||
      parseFloat(formData.applicationTime) <= 0
    ) {
      newErrors.applicationTime = "Tempo deve ser maior que zero";
    }

    if (!formData.applicationRate || parseFloat(formData.applicationRate) < 0) {
      newErrors.applicationRate =
        "Taxa de aplicação deve ser maior ou igual a zero";
    }

    if (!formData.ipcaRate || parseFloat(formData.ipcaRate) < 0) {
      newErrors.ipcaRate = "Taxa IPCA deve ser maior ou igual a zero";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateInvestment = () => {
    if (!validateForm()) return;

    const C = parseFloat(formData.initialCapital);
    const t = parseFloat(formData.applicationTime);
    const i = parseFloat(formData.applicationRate) / 100;
    const ipca = parseFloat(formData.ipcaRate) / 100;

    // M = C * (1 + i)^t
    const finalAmountInvestment = C * Math.pow(1 + i, t);
    const finalAmountIPCA = C * Math.pow(1 + ipca, t);
    const difference = finalAmountInvestment - finalAmountIPCA;

    // Generate chart data with at least 10 points
    const chartData = [];
    const intervals = Math.max(10, Math.ceil(t));
    const step = t / intervals;

    for (let period = 0; period <= intervals; period++) {
      const currentTime = period * step;
      const investmentValue = C * Math.pow(1 + i, currentTime);
      const ipcaValue = C * Math.pow(1 + ipca, currentTime);

      chartData.push({
        period: parseFloat(currentTime.toFixed(2)),
        investment: parseFloat(investmentValue.toFixed(2)),
        ipca: parseFloat(ipcaValue.toFixed(2)),
      });
    }

    setResult({
      finalAmountInvestment,
      finalAmountIPCA,
      difference,
      chartData,
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return value.toFixed(2) + "%";
  };

  return (
    <div className="space-y-6">
      {/* Input Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="initialCapital" className="text-sm font-medium">
              Capital Inicial (R$)
            </Label>
            <Input
              id="initialCapital"
              type="number"
              placeholder="Ex: 10000"
              value={formData.initialCapital}
              onChange={(e) =>
                setFormData({ ...formData, initialCapital: e.target.value })
              }
              className={errors.initialCapital ? "border-red-500" : ""}
            />
            {errors.initialCapital && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {errors.initialCapital}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="applicationTime" className="text-sm font-medium">
              Tempo de Aplicação (anos)
            </Label>
            <Input
              id="applicationTime"
              type="number"
              step="0.1"
              placeholder="Ex: 5"
              value={formData.applicationTime}
              onChange={(e) =>
                setFormData({ ...formData, applicationTime: e.target.value })
              }
              className={errors.applicationTime ? "border-red-500" : ""}
            />
            {errors.applicationTime && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {errors.applicationTime}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="applicationRate" className="text-sm font-medium">
              Taxa de Aplicação (%)
            </Label>
            <Input
              id="applicationRate"
              type="number"
              step="0.01"
              placeholder="Ex: 12.5"
              value={formData.applicationRate}
              onChange={(e) =>
                setFormData({ ...formData, applicationRate: e.target.value })
              }
              className={errors.applicationRate ? "border-red-500" : ""}
            />
            {errors.applicationRate && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {errors.applicationRate}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="ipcaRate" className="text-sm font-medium">
              Taxa Estimada IPCA (%)
            </Label>
            <Input
              id="ipcaRate"
              type="number"
              step="0.01"
              placeholder="Ex: 4.5"
              value={formData.ipcaRate}
              onChange={(e) =>
                setFormData({ ...formData, ipcaRate: e.target.value })
              }
              className={errors.ipcaRate ? "border-red-500" : ""}
            />
            {errors.ipcaRate && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {errors.ipcaRate}
              </p>
            )}
          </div>
        </div>
      </div>

      <Button
        onClick={calculateInvestment}
        className="w-full bg-emerald-600 hover:bg-emerald-700"
        size="lg"
      >
        <Calculator className="h-5 w-5 mr-2" />
        Calcular Investimento
      </Button>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-emerald-50 border-emerald-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-emerald-700">
                  Montante Final - Taxa de Aplicação
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-emerald-900">
                  {formatCurrency(result.finalAmountInvestment)}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-orange-50 border-orange-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-orange-700">
                  Montante Final - IPCA
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-orange-900">
                  {formatCurrency(result.finalAmountIPCA)}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-blue-50 border-blue-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-blue-700">
                  Diferença (Ganho Real)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p
                  className={`text-2xl font-bold ${result.difference >= 0 ? "text-blue-900" : "text-red-900"}`}
                >
                  {formatCurrency(result.difference)}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Evolução do Investimento ao Longo do Tempo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={result.chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="period"
                      label={{
                        value: "Tempo (anos)",
                        position: "insideBottom",
                        offset: -10,
                      }}
                    />
                    <YAxis
                      tickFormatter={(value) => formatCurrency(value)}
                      label={{
                        value: "Valor (R$)",
                        angle: -90,
                        position: "insideLeft",
                      }}
                    />
                    <Tooltip
                      formatter={(value: number, name: string) => [
                        formatCurrency(value),
                        name,
                      ]}
                      labelFormatter={(value) => `Ano ${value}`}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="investment"
                      stroke="#059669"
                      strokeWidth={3}
                      name="Taxa de Aplicação"
                      dot={{ fill: "#059669", strokeWidth: 2, r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="ipca"
                      stroke="#ea580c"
                      strokeWidth={3}
                      name="IPCA"
                      dot={{ fill: "#ea580c", strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
