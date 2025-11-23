import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, Dot } from "recharts";
import { Calculator, AlertCircle } from "lucide-react";

interface Point {
  x: number;
  y: number;
}

interface CalculationResult {
  point1: Point;
  point2: Point;
  slope: number;
  intercept: number;
  xIntercept: number | null;
  yIntercept: number;
  equation: string;
  chartData: Array<{
    x: number;
    y: number;
    isSpecial?: boolean;
  }>;
}

export function LinearEquationCalculator() {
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
    x1: "",
    y1: "",
    x2: "",
    y2: ""
  });

  const [result, setResult] = useState<CalculationResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.x1 === "" || formData.y1 === "" || formData.x2 === "" || formData.y2 === "") {
      newErrors.general = "Todos os campos devem ser preenchidos";
    }

    const x1 = parseFloat(formData.x1);
    const x2 = parseFloat(formData.x2);

    if (x1 === x2) {
      newErrors.general = "Os valores de x1 e x2 devem ser diferentes";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateLinearEquation = () => {
    if (!validateForm()) return;

    const x1 = parseFloat(formData.x1);
    const y1 = parseFloat(formData.y1);
    const x2 = parseFloat(formData.x2);
    const y2 = parseFloat(formData.y2);

    const point1: Point = { x: x1, y: y1 };
    const point2: Point = { x: x2, y: y2 };

    // Calculate slope (a)
    const slope = (y2 - y1) / (x2 - x1);

    // Calculate intercept (b) using point-slope form: y = a*x + b => b = y - a*x
    const intercept = y1 - slope * x1;

    // Calculate x-intercept (where y = 0): 0 = a*x + b => x = -b/a
    const xIntercept = slope === 0 ? null : -intercept / slope;

    // Y-intercept (where x = 0): y = a*0 + b = b
    const yIntercept = intercept;

    // Format equation
    const formatNumber = (num: number) => {
      const rounded = Math.round(num * 1000) / 1000;
      return rounded % 1 === 0 ? rounded.toString() : rounded.toFixed(3);
    };

    const slopeStr = formatNumber(slope);
    const interceptStr = formatNumber(intercept);
    const interceptSign = intercept >= 0 ? "+" : "";
    const equation = `f(x) = ${slopeStr}x ${interceptSign} ${interceptStr}`;

    // Generate chart data
    const minX = Math.min(x1, x2) - Math.abs(x2 - x1) * 0.5;
    const maxX = Math.max(x1, x2) + Math.abs(x2 - x1) * 0.5;

    const chartData = [];
    const step = (maxX - minX) / 20;

    for (let x = minX; x <= maxX; x += step) {
      chartData.push({
        x: Math.round(x * 100) / 100,
        y: slope * x + intercept
      });
    }

    // Add special points
    if (xIntercept !== null && xIntercept >= minX && xIntercept <= maxX) {
      const existingIndex = chartData.findIndex(
        (point) => Math.abs(point.x - xIntercept) < step / 2
      );
      if (existingIndex !== -1) {
        chartData[existingIndex].isSpecial = true;
      } else {
        chartData.push({
          x: Math.round(xIntercept * 100) / 100,
          y: 0,
          isSpecial: true
        });
      }
    }

    if (yIntercept >= chartData[0].y * 1.2 || yIntercept <= chartData[chartData.length - 1].y * 1.2) {
      const existingIndex = chartData.findIndex(
        (point) => Math.abs(point.x) < step / 2
      );
      if (existingIndex !== -1) {
        chartData[existingIndex].isSpecial = true;
      }
    }

    chartData.sort((a, b) => a.x - b.x);

    setResult({
      point1,
      point2,
      slope,
      intercept,
      xIntercept,
      yIntercept,
      equation,
      chartData
    });
  };

  const formatNumber = (num: number | null) => {
    if (num === null) return "Não existe";
    const rounded = Math.round(num * 100) / 100;
    return rounded % 1 === 0 ? rounded.toString() : rounded.toFixed(2);
  };

  return (
    <div className="space-y-6">
      {/* Input Form */}
      <Card className="bg-white border-emerald-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Coordenadas dos Pontos
          </CardTitle>
          <p className="text-sm text-gray-600">
            Insira as coordenadas (x, y) de dois pontos distintos
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Point 1 */}
            <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900">Ponto 1</h3>
              <div className="space-y-2">
                <Label htmlFor="x1" className="text-sm font-medium">
                  x₁
                </Label>
                <Input
                  id="x1"
                  type="number"
                  step="0.01"
                  placeholder="Ex: 0"
                  value={formData.x1}
                  onChange={(e) => setFormData({ ...formData, x1: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="y1" className="text-sm font-medium">
                  y₁
                </Label>
                <Input
                  id="y1"
                  type="number"
                  step="0.01"
                  placeholder="Ex: 2"
                  value={formData.y1}
                  onChange={(e) => setFormData({ ...formData, y1: e.target.value })}
                />
              </div>
            </div>

            {/* Point 2 */}
            <div className="space-y-4 p-4 bg-green-50 rounded-lg border border-green-200">
              <h3 className="font-semibold text-green-900">Ponto 2</h3>
              <div className="space-y-2">
                <Label htmlFor="x2" className="text-sm font-medium">
                  x₂
                </Label>
                <Input
                  id="x2"
                  type="number"
                  step="0.01"
                  placeholder="Ex: 4"
                  value={formData.x2}
                  onChange={(e) => setFormData({ ...formData, x2: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="y2" className="text-sm font-medium">
                  y₂
                </Label>
                <Input
                  id="y2"
                  type="number"
                  step="0.01"
                  placeholder="Ex: 10"
                  value={formData.y2}
                  onChange={(e) => setFormData({ ...formData, y2: e.target.value })}
                />
              </div>
            </div>
          </div>

          {errors.general && (
            <p className="text-sm text-red-500 flex items-center gap-1 mt-4">
              <AlertCircle className="h-4 w-4" />
              {errors.general}
            </p>
          )}

          <Button
            onClick={calculateLinearEquation}
            className="w-full bg-emerald-600 hover:bg-emerald-700 mt-6"
            size="lg"
          >
            <Calculator className="h-5 w-5 mr-2" />
            Calcular Equação da Reta
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Results Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-purple-50 border-purple-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-purple-700">
                  Equação da Reta
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-mono font-bold text-purple-900">
                  {result.equation}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-blue-50 border-blue-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-blue-700">
                  Coeficiente Angular (a)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-blue-900">
                  {formatNumber(result.slope)}
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  Inclinação da reta
                </p>
              </CardContent>
            </Card>

            <Card className="bg-green-50 border-green-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-green-700">
                  Intercepto Y (b)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-green-900">
                  {formatNumber(result.yIntercept)}
                </p>
                <p className="text-xs text-green-600 mt-1">
                  Ponto onde cruza eixo Y
                </p>
              </CardContent>
            </Card>

            <Card className="bg-orange-50 border-orange-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-orange-700">
                  Raiz da Função (x)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-orange-900">
                  {formatNumber(result.xIntercept)}
                </p>
                <p className="text-xs text-orange-600 mt-1">
                  Ponto onde cruza eixo X
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Input Points Info */}
          <Card className="bg-gray-50 border-gray-200">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Pontos Utilizados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-white rounded border border-gray-200">
                  <p className="text-xs text-gray-600">Ponto 1</p>
                  <p className="font-mono text-sm font-bold">
                    ({formatNumber(result.point1.x)}, {formatNumber(result.point1.y)})
                  </p>
                </div>
                <div className="p-3 bg-white rounded border border-gray-200">
                  <p className="text-xs text-gray-600">Ponto 2</p>
                  <p className="font-mono text-sm font-bold">
                    ({formatNumber(result.point2.x)}, {formatNumber(result.point2.y)})
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Graph */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Gráfico da Função
              </CardTitle>
              <p className="text-sm text-gray-600">
                Visualização da reta com destaque aos pontos especiais
              </p>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={result.chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="x" 
                      type="number"
                      label={{ value: "x", position: "insideBottomRight", offset: -5 }}
                    />
                    <YAxis 
                      label={{ value: "f(x)", angle: -90, position: "insideLeft" }}
                    />
                    <Tooltip
                      formatter={(value: number) => value.toFixed(2)}
                      labelFormatter={(value) => `x = ${value.toFixed(2)}`}
                    />
                    <Legend />
                    
                    {/* Reference lines */}
                    <ReferenceLine 
                      y={0} 
                      stroke="#cccccc" 
                      strokeDasharray="5 5"
                      label={{ value: "Eixo X", position: "right", fill: "#666" }}
                    />
                    <ReferenceLine 
                      x={0} 
                      stroke="#cccccc" 
                      strokeDasharray="5 5"
                      label={{ value: "Eixo Y", position: "top", fill: "#666" }}
                    />

                    {/* Y-intercept marker */}
                    {result.yIntercept !== null && (
                      <ReferenceLine
                        y={result.yIntercept}
                        stroke="#10b981"
                        strokeDasharray="3 3"
                        opacity={0.5}
                      />
                    )}

                    {/* X-intercept marker */}
                    {result.xIntercept !== null && (
                      <ReferenceLine
                        x={result.xIntercept}
                        stroke="#f97316"
                        strokeDasharray="3 3"
                        opacity={0.5}
                      />
                    )}

                    {/* Main line */}
                    <Line
                      type="monotone"
                      dataKey="y"
                      stroke="#3b82f6"
                      dot={(props) => {
                        const { cx, cy, payload } = props;
                        if (payload.isSpecial) {
                          return (
                            <circle
                              cx={cx}
                              cy={cy}
                              r={6}
                              fill="#dc2626"
                              stroke="#991b1b"
                              strokeWidth={2}
                            />
                          );
                        }
                        return null;
                      }}
                      isAnimationActive={false}
                      name="f(x)"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-gray-600 mt-4 text-center">
                ● Pontos destacados em vermelho indicam as raízes e interceptos
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
