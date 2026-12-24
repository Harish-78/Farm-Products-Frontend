import { useState } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import {
  Copy,
  Check,
  Plug,
  ShieldCheck,
  Terminal,
  Sparkles,
  ExternalLink,
} from "lucide-react";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");
const MCP_URL = `${API_BASE}/mcp`;

function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <code className="flex-1 px-3 py-2 rounded-lg bg-muted text-xs font-mono truncate border border-border">
          {value}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          className="px-3 py-2 rounded-lg border border-border bg-background hover:bg-muted text-xs font-medium flex items-center gap-1.5 shrink-0 transition-colors"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-600" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

export default function McpConnectPage() {
  const stdioConfig = JSON.stringify(
    {
      mcpServers: {
        poongodi: {
          command: "npx",
          args: [
            "tsx",
            "/Users/achit247/Projects/Poongodi/backend/src/mcp/stdio.ts",
          ],
        },
      },
    },
    null,
    2,
  );

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Plug className="h-6 w-6 text-emerald-600" />
            MCP Connect &amp; Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Connect Poongodi Farm Products to Claude, ChatGPT, or Gemini using
            Streamable HTTP + OAuth 2.1.
          </p>
        </div>

        {/* Endpoint & OAuth Discovery */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Remote MCP Server (Streamable HTTP + OAuth 2.1)
          </div>
          <CopyField label="MCP Server URL" value={MCP_URL} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CopyField
              label="Protected Resource Metadata"
              value={`${API_BASE}/.well-known/oauth-protected-resource`}
            />
            <CopyField
              label="Authorization Server Metadata"
              value={`${API_BASE}/.well-known/oauth-authorization-server`}
            />
          </div>
        </div>

        {/* Client Setup Guides */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Claude (Web / Desktop)
            </div>
            <ol className="text-xs text-muted-foreground space-y-1.5 list-decimal list-inside">
              <li>
                Open <strong>Settings → Connectors</strong>.
              </li>
              <li>
                Click <strong>Add custom connector</strong>.
              </li>
              <li>
                Paste the <strong>MCP Server URL</strong> above.
              </li>
              <li>Complete the OAuth login &amp; consent prompt.</li>
            </ol>
            <a
              href="https://claude.ai/settings/connectors"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 text-xs font-medium transition-colors"
            >
              Open Claude Connectors <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Sparkles className="h-4 w-4 text-emerald-500" />
              ChatGPT
            </div>
            <ol className="text-xs text-muted-foreground space-y-1.5 list-decimal list-inside">
              <li>
                Open <strong>Settings → Connectors / Apps</strong>.
              </li>
              <li>
                Enable Developer Mode if required, then <strong>Create</strong>.
              </li>
              <li>
                Enter the <strong>MCP Server URL</strong> and select{" "}
                <strong>OAuth</strong>.
              </li>
              <li>Sign in on the Poongodi consent screen.</li>
            </ol>
            <a
              href="https://chatgpt.com/#settings/Connectors"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 text-xs font-medium transition-colors"
            >
              Open ChatGPT Connectors <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Sparkles className="h-4 w-4 text-blue-500" />
              Gemini
            </div>
            <ol className="text-xs text-muted-foreground space-y-1.5 list-decimal list-inside">
              <li>Open your Gemini MCP / Extensions settings.</li>
              <li>Add a new remote Streamable HTTP MCP server.</li>
              <li>
                Use the <strong>MCP Server URL</strong> above.
              </li>
              <li>Approve access via the OAuth 2.1 flow.</li>
            </ol>
            <a
              href="https://gemini.google.com/app"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 text-xs font-medium transition-colors"
            >
              Open Gemini <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Local Stdio Config */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Terminal className="h-4 w-4 text-muted-foreground" />
            Local Stdio Config (Claude Desktop / Cursor)
          </div>
          <pre className="p-3 rounded-lg bg-muted text-xs font-mono overflow-x-auto border border-border">
            {stdioConfig}
          </pre>
        </div>
      </div>
    </AdminLayout>
  );
}
