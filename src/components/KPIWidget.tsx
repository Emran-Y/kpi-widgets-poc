import { useEffect, useRef, useState, useCallback } from "react";
import { variableStore } from "../store/variableStore";
import type { WidgetConfig } from "../types/widget";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type WidgetResult = {
  value: string;
  color?: string;
};

type SandboxMessage =
  | { type: "result"; widgetId: string; value: WidgetResult }
  | { type: "variable"; key: string; value: unknown };

type Props = {
  config: WidgetConfig;
  data: Record<string, unknown>;
};

const colorToVariant: Record<string, string> = {
  blue: "bg-blue-100 text-blue-800 border-blue-200",
  green: "bg-green-100 text-green-800 border-green-200",
  red: "bg-red-100 text-red-800 border-red-200",
  orange: "bg-orange-100 text-orange-800 border-orange-200",
  gray: "bg-gray-100 text-gray-600 border-gray-200",
};

export const KPIWidget = ({ config, data }: Props) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [result, setResult] = useState<WidgetResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const iframeReady = useRef(false);

  const sendToSandbox = useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe || !iframeReady.current) return;

    const input = {
      ...data,
      ...variableStore.getAll(),
    };

    iframe.contentWindow?.postMessage(
      { type: "run", widgetId: config.id, code: config.code, input },
      "*"
    );
  }, [data, config.code, config.id]);

  // Handle only result messages for this widget — variable messages are handled once in App
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data as SandboxMessage;
      if (msg.type === "result" && msg.widgetId === config.id) {
        setResult(msg.value);
        setIsLoading(false);
      }
    };

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [config.id]);

  // Re-run when data or code changes
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const onLoad = () => {
      iframeReady.current = true;
      sendToSandbox();
    };

    if (iframe.contentDocument?.readyState === "complete") {
      iframeReady.current = true;
      sendToSandbox();
    } else {
      iframe.onload = onLoad;
    }
  }, [sendToSandbox]);

  // Re-run whenever the variable store changes (e.g. egfr arrives from Widget 1)
  useEffect(() => {
    const unsubscribe = variableStore.subscribe(() => {
      sendToSandbox();
    });
    return () => { unsubscribe(); };
  }, [sendToSandbox]);

  const colorClass = result?.color
    ? (colorToVariant[result.color] ?? "bg-slate-100 text-slate-700 border-slate-200")
    : "bg-slate-100 text-slate-500 border-slate-200";

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          {config.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <iframe
          ref={iframeRef}
          src="/sandbox.html"
          sandbox="allow-scripts"
          className="hidden"
          title={`sandbox-${config.id}`}
        />
        {isLoading ? (
          <div className="h-8 w-24 animate-pulse rounded bg-muted" />
        ) : (
          <Badge
            className={`text-base px-3 py-1 font-semibold border ${colorClass}`}
            variant="outline"
          >
            {result?.value ?? "—"}
          </Badge>
        )}
      </CardContent>
    </Card>
  );
};
