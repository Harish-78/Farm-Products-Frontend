import type { ComplianceResult } from '@/types/labelDesigner';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { useLabelDesignerStore } from '@/stores/useLabelDesignerStore';

interface CompliancePanelProps {
  compliance: ComplianceResult | null;
}

export function CompliancePanel({ compliance }: CompliancePanelProps) {
  const { selectLayer } = useLabelDesignerStore();

  if (!compliance) {
    return (
      <p className="text-xs text-muted-foreground p-3">
        Save or click Validate to check India FSSAI packaging rules.
      </p>
    );
  }

  return (
    <div className="space-y-3 p-3 text-xs">
      <div
        className={`flex items-center gap-2 rounded-md p-2 font-medium ${
          compliance.ok
            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
            : 'bg-destructive/10 text-destructive'
        }`}
      >
        {compliance.ok ? (
          <>
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Ready for Print Export</span>
          </>
        ) : (
          <>
            <XCircle className="h-4 w-4 shrink-0" />
            <span>{compliance.errors.length} Blocking Error(s)</span>
          </>
        )}
      </div>

      {compliance.errors.length > 0 && (
        <div className="space-y-1.5">
          <div className="font-semibold text-destructive">Errors (Block Export)</div>
          {compliance.errors.map((err, i) => (
            <div
              key={i}
              onClick={() => err.layerId && selectLayer(err.layerId)}
              className="rounded border border-destructive/30 bg-destructive/5 p-2 cursor-pointer"
            >
              {err.message}
            </div>
          ))}
        </div>
      )}

      {compliance.warnings.length > 0 && (
        <div className="space-y-1.5">
          <div className="font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
            <AlertTriangle className="h-3.5 w-3.5" />
            Warnings ({compliance.warnings.length})
          </div>
          {compliance.warnings.map((warn, i) => (
            <div
              key={i}
              onClick={() => warn.layerId && selectLayer(warn.layerId)}
              className="rounded border border-amber-500/30 bg-amber-500/5 p-2 cursor-pointer"
            >
              {warn.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
