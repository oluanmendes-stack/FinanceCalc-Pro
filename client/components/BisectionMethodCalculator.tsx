import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, AlertCircle, Info } from "lucide-react";

interface BisectionIteration {
  iteration: number;
  xInitial: number;
  xMidpoint: number;
  xFinal: number;
  fXInitial: number;
  fXMidpoint: number;
  fXFinal: number;
  tolerance: number;
}

interface CalculationResult {
  isValidInterval: boolean;
  root: number | null;
  iterations: BisectionIteration[];
  finalMessage: string;
  converged: boolean;
  iterationCount: number;
}

export function BisectionMethodCalculator() {
  const [functionExpression, setFunctionExpression] = useState("x**3 - 2");
  const [functionError, setFunctionError] = useState("");

  const evaluateFunction = (x: number): number => {
    try {
      // Create a safe function from the expression
      const func = new Function("x", "Math", `return ${functionExpression}`);
      const result = func(x, Math);
      if (typeof result !== "number" || !isFinite(result)) {
        return NaN;
      }
      return result;
    } catch (error) {
      return NaN;
    }
  };

  const validateFunction = (expression: string): boolean => {
    try {
      const func = new Function("x", "Math", `return ${expression}`);
      const testValue = func(1, Math);
      return typeof testValue === "number" && isFinite(testValue);
    } catch (error) {
      return false;
    }
  };

  const updateFunction = (expression: string) => {
    setFunctionExpression(expression);
    if (expression.trim() === "") {
      setFunctionError("Função não pode estar vazia");
    } else if (!validateFunction(expression)) {
      setFunctionError("Função inválida. Use x para a variável e funções Math (sin, cos, sqrt, etc)");
    } else {
      setFunctionError("");
    }
  };

  const [formData, setFormData] = useState({
    xInitial: "-2",
    xFinal: "2",
    tolerance: "0.0001",
    maxIterations: "100"
  });

  const [result, setResult] = useState<CalculationResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (
      formData.xInitial === "" ||
      formData.xFinal === "" ||
      formData.tolerance === "" ||
      formData.maxIterations === ""
    ) {
      newErrors.general = "Todos os campos devem ser preenchidos";
    }

    const xInitial = parseFloat(formData.xInitial);
    const xFinal = parseFloat(formData.xFinal);
    const tolerance = parseFloat(formData.tolerance);
    const maxIterations = parseInt(formData.maxIterations);

    if (xInitial >= xFinal) {
      newErrors.interval = "x inicial deve ser menor que x final";
    }

    if (tolerance <= 0) {
      newErrors.tolerance = "Tolerância deve ser maior que zero";
    }

    if (maxIterations < 1) {
      newErrors.maxIterations = "Máximo de iterações deve ser maior que zero";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateBisection = () => {
    if (functionError || !validateFunction(functionExpression)) {
      setErrors({ general: "Função inválida. Corrija a expressão antes de calcular." });
      return;
    }

    if (!validateForm()) return;

    const xInitial = parseFloat(formData.xInitial);
    const xFinal = parseFloat(formData.xFinal);
    const tolerance = parseFloat(formData.tolerance);
    const maxIterations = parseInt(formData.maxIterations);

    // Check if the interval is valid (signs must be opposite)
    const fXInitial = evaluateFunction(xInitial);
    const fXFinal = evaluateFunction(xFinal);
    const isValidInterval = fXInitial * fXFinal < 0;

    const iterations: BisectionIteration[] = [];
    let a = xInitial;
    let b = xFinal;
    let currentTolerance = Infinity;
    let iteration = 0;
    let converged = false;
    let root: number | null = null;

    while (iteration < maxIterations && currentTolerance > tolerance) {
      iteration++;
      const xMidpoint = (a + b) / 2;
      const fA = evaluateFunction(a);
      const fB = evaluateFunction(b);
      const fMid = evaluateFunction(xMidpoint);

      // Calculate tolerance
      if (iteration > 1) {
        currentTolerance = Math.abs(xMidpoint - iterations[iteration - 2].xMidpoint);
      } else {
        currentTolerance = Math.abs(b - a);
      }

      iterations.push({
        iteration,
        xInitial: a,
        xMidpoint,
        xFinal: b,
        fXInitial: fA,
        fXMidpoint: fMid,
        fXFinal: fB,
        tolerance: currentTolerance
      });

      // Check if we found the root
      if (Math.abs(fMid) < 1e-10 || currentTolerance < tolerance) {
        converged = true;
        root = xMidpoint;
        break;
      }

      // Update interval
      if (fA * fMid < 0) {
        b = xMidpoint;
      } else {
        a = xMidpoint;
      }
    }

    if (!converged && iteration >= maxIterations) {
      root = (a + b) / 2;
    }

    const finalMessage = isValidInterval
      ? converged
        ? `Raiz encontrada com convergência: ${root?.toFixed(6)}`
        : `Máximo de iterações atingido. Aproximação: ${root?.toFixed(6)}`
      : "Intervalo inválido: f(x_inicial) e f(x_final) devem ter sinais opostos";

    setResult({
      isValidInterval,
      root,
      iterations,
      finalMessage,
      converged,
      iterationCount: iteration
    });
  };

  const formatNumber = (num: number) => {
    return num.toFixed(6);
  };

  return (
    <div className="space-y-6">
      {/* Function Input */}
      <Card className="bg-cyan-50 border-cyan-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyan-900">
            <Info className="h-5 w-5" />
            Função f(x)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="functionExpression" className="text-sm font-medium text-cyan-900">
              Digite a função usando x como variável
            </Label>
            <Input
              id="functionExpression"
              type="text"
              placeholder="Ex: x**3 - 2, Math.sin(x) - 0.5, x**2 - 4"
              value={functionExpression}
              onChange={(e) => updateFunction(e.target.value)}
              className={`font-mono ${functionError ? "border-red-500" : "border-cyan-200"}`}
            />
            {functionError && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {functionError}
              </p>
            )}
          </div>
          <div className="bg-white rounded p-3 border border-cyan-200">
            <p className="text-xs text-cyan-700">
              <strong>Exemplos:</strong> x**3 - 2, x**2 - 4, Math.sin(x), Math.sqrt(x) - 3, x - Math.cos(x)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Input Form */}
      <Card className="bg-white border-emerald-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Parâmetros da Bisseção
          </CardTitle>
          <p className="text-sm text-gray-600">
            Defina o intervalo, tolerância e número máximo de iterações
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Interval */}
            <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900">Intervalo</h3>
              <div className="space-y-2">
                <Label htmlFor="xInitial" className="text-sm font-medium">
                  x inicial
                </Label>
                <Input
                  id="xInitial"
                  type="number"
                  step="0.01"
                  placeholder="Ex: -2"
                  value={formData.xInitial}
                  onChange={(e) => setFormData({ ...formData, xInitial: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="xFinal" className="text-sm font-medium">
                  x final
                </Label>
                <Input
                  id="xFinal"
                  type="number"
                  step="0.01"
                  placeholder="Ex: 2"
                  value={formData.xFinal}
                  onChange={(e) => setFormData({ ...formData, xFinal: e.target.value })}
                />
              </div>
            </div>

            {/* Convergence */}
            <div className="space-y-4 p-4 bg-green-50 rounded-lg border border-green-200">
              <h3 className="font-semibold text-green-900">Convergência</h3>
              <div className="space-y-2">
                <Label htmlFor="tolerance" className="text-sm font-medium">
                  Tolerância desejada
                </Label>
                <Input
                  id="tolerance"
                  type="number"
                  step="0.00001"
                  placeholder="Ex: 0.0001"
                  value={formData.tolerance}
                  onChange={(e) => setFormData({ ...formData, tolerance: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxIterations" className="text-sm font-medium">
                  Número máximo de iterações
                </Label>
                <Input
                  id="maxIterations"
                  type="number"
                  min="1"
                  placeholder="Ex: 100"
                  value={formData.maxIterations}
                  onChange={(e) => setFormData({ ...formData, maxIterations: e.target.value })}
                />
              </div>
            </div>
          </div>

          {(errors.general || errors.interval || errors.tolerance || errors.maxIterations) && (
            <div className="text-sm text-red-500 flex items-center gap-1 mt-4">
              <AlertCircle className="h-4 w-4" />
              <div>
                {errors.general && <p>{errors.general}</p>}
                {errors.interval && <p>{errors.interval}</p>}
                {errors.tolerance && <p>{errors.tolerance}</p>}
                {errors.maxIterations && <p>{errors.maxIterations}</p>}
              </div>
            </div>
          )}

          <Button
            onClick={calculateBisection}
            disabled={!!functionError}
            className={`w-full mt-6 ${
              functionError
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
            size="lg"
          >
            <Calculator className="h-5 w-5 mr-2" />
            Calcular Bisseção
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Validity and Result */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className={result.isValidInterval ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}>
              <CardHeader className="pb-3">
                <CardTitle className={`text-sm font-medium ${result.isValidInterval ? "text-green-700" : "text-red-700"}`}>
                  Status do Intervalo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`text-lg font-bold ${result.isValidInterval ? "text-green-900" : "text-red-900"}`}>
                  {result.isValidInterval ? "✓ Válido" : "✗ Inválido"}
                </p>
                <p className={`text-xs mt-1 ${result.isValidInterval ? "text-green-600" : "text-red-600"}`}>
                  {result.isValidInterval
                    ? "Sinais opostos nos extremos"
                    : "f(x_inicial) e f(x_final) devem ter sinais opostos"}
                </p>
              </CardContent>
            </Card>

            {result.isValidInterval && (
              <Card className={result.converged ? "bg-emerald-50 border-emerald-200" : "bg-orange-50 border-orange-200"}>
                <CardHeader className="pb-3">
                  <CardTitle className={`text-sm font-medium ${result.converged ? "text-emerald-700" : "text-orange-700"}`}>
                    Raiz Aproximada
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className={`text-lg font-mono font-bold ${result.converged ? "text-emerald-900" : "text-orange-900"}`}>
                    x ≈ {result.root?.toFixed(6)}
                  </p>
                  <p className={`text-xs mt-1 ${result.converged ? "text-emerald-600" : "text-orange-600"}`}>
                    Iterações: {result.iterationCount}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Final Message */}
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-blue-700">Resultado Final</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-blue-900 font-semibold">{result.finalMessage}</p>
            </CardContent>
          </Card>

          {/* Iterations Table */}
          {result.isValidInterval && result.iterations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Tabela de Iterações</CardTitle>
                <p className="text-sm text-gray-600">
                  Tolerância = valor absoluto da diferença entre iterações sucessivas
                </p>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-100 border-b-2 border-gray-300">
                        <th className="border border-gray-300 px-2 py-2 text-left font-semibold">i</th>
                        <th className="border border-gray-300 px-2 py-2 text-left font-semibold">x inicial</th>
                        <th className="border border-gray-300 px-2 py-2 text-left font-semibold">x médio</th>
                        <th className="border border-gray-300 px-2 py-2 text-left font-semibold">x final</th>
                        <th className="border border-gray-300 px-2 py-2 text-left font-semibold">f(x inicial)</th>
                        <th className="border border-gray-300 px-2 py-2 text-left font-semibold">f(x médio)</th>
                        <th className="border border-gray-300 px-2 py-2 text-left font-semibold">f(x final)</th>
                        <th className="border border-gray-300 px-2 py-2 text-left font-semibold">tolerância</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.iterations.map((iter, index) => (
                        <tr
                          key={index}
                          className={`${
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          } border-b border-gray-200 hover:bg-blue-50 transition-colors`}
                        >
                          <td className="border border-gray-300 px-2 py-2 font-semibold">{iter.iteration}</td>
                          <td className="border border-gray-300 px-2 py-2 font-mono text-xs">
                            {formatNumber(iter.xInitial)}
                          </td>
                          <td className="border border-gray-300 px-2 py-2 font-mono text-xs">
                            {formatNumber(iter.xMidpoint)}
                          </td>
                          <td className="border border-gray-300 px-2 py-2 font-mono text-xs">
                            {formatNumber(iter.xFinal)}
                          </td>
                          <td className="border border-gray-300 px-2 py-2 font-mono text-xs">
                            {formatNumber(iter.fXInitial)}
                          </td>
                          <td className="border border-gray-300 px-2 py-2 font-mono text-xs">
                            {formatNumber(iter.fXMidpoint)}
                          </td>
                          <td className="border border-gray-300 px-2 py-2 font-mono text-xs">
                            {formatNumber(iter.fXFinal)}
                          </td>
                          <td className="border border-gray-300 px-2 py-2 font-mono text-xs font-semibold">
                            {formatNumber(iter.tolerance)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
