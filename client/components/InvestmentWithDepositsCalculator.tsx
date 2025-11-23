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
import { Calculator, TrendingUp, AlertCircle, DollarSign } from "lucide-react";

interface CalculationResult {
  finalAmountInvestment: number;
  finalAmountIPCA: number;
  difference: number;
  totalContributions: number;
  chartData: Array<{
    period: number;
    investment: number;
    ipca: number;
  }>;
}

export function InvestmentWithDepositsCalculator() {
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
    periodicDeposit: "",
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
      !formData.periodicDeposit ||
      parseFloat(formData.periodicDeposit) <= 0
    ) {
      newErrors.periodicDeposit = "Aporte periódico deve ser maior que zero";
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

  const calculateInvestmentWithDeposits = () => {
    if (!validateForm()) return;

    const C = parseFloat(formData.initialCapital);
    const A = parseFloat(formData.periodicDeposit);
    const t = parseFloat(formData.applicationTime);
    const i = parseFloat(formData.applicationRate) / 100;
    const ipca = parseFloat(formData.ipcaRate) / 100;

    // M = C * (1 + i)^t + A * [(1 + i)^t - 1] / i
    const finalAmountInvestment =
      C * Math.pow(1 + i, t) +
      (i !== 0 ? (A * (Math.pow(1 + i, t) - 1)) / i : A * t);
    const finalAmountIPCA =
      C * Math.pow(1 + ipca, t) +
      (ipca !== 0 ? (A * (Math.pow(1 + ipca, t) - 1)) / ipca : A * t);
    const difference = finalAmountInvestment - finalAmountIPCA;
    const totalContributions = C + A * t;

    // Generate chart data with at least 10 points
    const chartData = [];
    const intervals = Math.max(10, Math.ceil(t));
    const step = t / intervals;

    for (let period = 0; period <= intervals; period++) {
      const currentTime = period * step;

      // Calculate compound interest for initial capital
      const capitalInvestment = C * Math.pow(1 + i, currentTime);
      const capitalIPCA = C * Math.pow(1 + ipca, currentTime);

      // Calculate annuity for periodic deposits
      const depositsInvestment =
        currentTime > 0 && i !== 0
          ? (A * (Math.pow(1 + i, currentTime) - 1)) / i
          : A * currentTime;
      const depositsIPCA =
        currentTime > 0 && ipca !== 0
          ? (A * (Math.pow(1 + ipca, currentTime) - 1)) / ipca
          : A * currentTime;

      const investmentValue = capitalInvestment + depositsInvestment;
      const ipcaValue = capitalIPCA + depositsIPCA;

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
      totalContributions,
      chartData,
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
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
            <Label htmlFor="periodicDeposit" className="text-sm font-medium">
              Aporte Periódico Anual (R$)
            </Label>
            <Input
              id="periodicDeposit"
              type="number"
              placeholder="Ex: 1200"
              value={formData.periodicDeposit}
              onChange={(e) =>
                setFormData({ ...formData, periodicDeposit: e.target.value })
              }
              className={errors.periodicDeposit ? "border-red-500" : ""}
            />
            {errors.periodicDeposit && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {errors.periodicDeposit}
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
              placeholder="Ex: 10"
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
              Taxa de Aplicação (% ao ano)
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

          {/* Info Card */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-4">
              <div className="flex items-start gap-2">
                <DollarSign className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-800">
                    Fórmula Utilizada
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    M = C × (1 + i)^t + A × [(1 + i)^t - 1] / i
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Button
        onClick={calculateInvestmentWithDeposits}
        className="w-full bg-emerald-600 hover:bg-emerald-700"
        size="lg"
      >
        <Calculator className="h-5 w-5 mr-2" />
        Calcular Investimento com Aportes
      </Button>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-emerald-50 border-emerald-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-emerald-700">
                  Montante Final - Taxa de Aplicação
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-emerald-900">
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
                <p className="text-xl font-bold text-orange-900">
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
                  className={`text-xl font-bold ${result.difference >= 0 ? "text-blue-900" : "text-red-900"}`}
                >
                  {formatCurrency(result.difference)}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-purple-50 border-purple-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-purple-700">
                  Total Investido
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-purple-900">
                  {formatCurrency(result.totalContributions)}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Evolução do Investimento com Aportes Periódicos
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
