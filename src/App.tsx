import { useEffect, useState } from "react";
import { fetchWidgets } from "./api/widgetApi";
import { KPIList } from "./components/KPIList";
import { WidgetEditor } from "./components/WidgetEditor";
import { variableStore } from "./store/variableStore";
import type { WidgetConfig } from "./types/widget";
import { Badge } from "@/components/ui/badge";

type VariableMessage = { type: "variable"; key: string; value: unknown };

const MOCK_DATA = {
  creatinine: 1.2,
  age: 50,
};

function App() {
  const [widgets, setWidgets] = useState<WidgetConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    variableStore.reset();
    setIsLoading(true);
    try {
      const data = await fetchWidgets();
      setWidgets(data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  // Single global handler for variable messages — prevents the per-widget infinite loop
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data as VariableMessage;
      if (msg.type === "variable" && msg.key) {
        variableStore.set(msg.key, msg.value);
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight">KPI Widget Engine</h1>
            <p className="text-sm text-muted-foreground">
              Dynamic clinical widgets with sandboxed JS execution
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              Patient: Age {MOCK_DATA.age}, Creatinine {MOCK_DATA.creatinine}
            </Badge>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        <section>
          <h2 className="text-base font-semibold mb-4 text-foreground">
            Widget Editor
          </h2>
          <WidgetEditor onCreated={load} />
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-foreground">
              Live Widgets
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({widgets.length})
              </span>
            </h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-28 rounded-lg border bg-card animate-pulse"
                />
              ))}
            </div>
          ) : (
            <KPIList widgets={widgets} data={MOCK_DATA} />
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
