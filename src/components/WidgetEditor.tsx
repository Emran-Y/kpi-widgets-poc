import { useState } from "react";
import Editor from "@monaco-editor/react";
import { createWidget } from "../api/widgetApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const DEFAULT_CODE = `function run(input) {
  return { value: String(input.value), color: "blue" };
}`;

type PreviewResult = {
  value: string;
  color?: string;
};

const colorToClass: Record<string, string> = {
  blue: "bg-blue-100 text-blue-800 border-blue-200",
  green: "bg-green-100 text-green-800 border-green-200",
  red: "bg-red-100 text-red-800 border-red-200",
  orange: "bg-orange-100 text-orange-800 border-orange-200",
  gray: "bg-gray-100 text-gray-600 border-gray-200",
};

type Props = {
  onCreated: () => void;
};

export const WidgetEditor = ({ onCreated }: Props) => {
  const [title, setTitle] = useState("");
  const [code, setCode] = useState(DEFAULT_CODE);
  const [jsonInput, setJsonInput] = useState('{"value": 72}');
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const runPreview = () => {
    setPreviewError(null);
    setPreview(null);
    try {
      const parsed: unknown = JSON.parse(jsonInput);
      const fn = new Function("input", `${code}\nreturn run(input);`);
      const result = fn(parsed) as PreviewResult;
      setPreview(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setPreviewError(message);
      setPreview({ value: "Error", color: "red" });
    }
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    setIsSaving(true);
    try {
      await createWidget({
        id: Date.now().toString(),
        title: title.trim(),
        code,
      });
      setTitle("");
      setCode(DEFAULT_CODE);
      setJsonInput('{"value": 72}');
      setPreview(null);
      onCreated();
    } finally {
      setIsSaving(false);
    }
  };

  const previewColorClass = preview?.color
    ? (colorToClass[preview.color] ?? "bg-slate-100 text-slate-700 border-slate-200")
    : "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Create Widget</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground mb-1 block">
            Widget Title
          </label>
          <Input
            placeholder="e.g. Blood Pressure"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-foreground mb-1 block">
            Input JSON (test data)
          </label>
          <Textarea
            className="font-mono text-sm"
            rows={3}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-foreground mb-1 block">
            JavaScript Logic
          </label>
          <div className="rounded-md border overflow-hidden">
            <Editor
              height="220px"
              defaultLanguage="javascript"
              value={code}
              onChange={(v) => setCode(v ?? "")}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                wordWrap: "on",
                tabSize: 2,
              }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Button variant="outline" onClick={runPreview}>
            Preview
          </Button>
          <Button onClick={handleSave} disabled={isSaving || !title.trim()}>
            {isSaving ? "Saving…" : "Save Widget"}
          </Button>

          {preview && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Result:</span>
              <Badge
                variant="outline"
                className={`font-semibold border ${previewColorClass}`}
              >
                {preview.value}
              </Badge>
            </div>
          )}

          {previewError && (
            <p className="text-xs text-destructive font-mono">{previewError}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
