import type { WidgetConfig } from "../types/widget";
import { KPIWidget } from "./KPIWidget";

type Props = {
  widgets: WidgetConfig[];
  data: Record<string, unknown>;
};

export const KPIList = ({ widgets, data }: Props) => {
  if (widgets.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No widgets yet. Create one above.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {widgets.map((w) => (
        <KPIWidget key={w.id} config={w} data={data} />
      ))}
    </div>
  );
};
