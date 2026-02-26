"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";


export default function Page() {

  const [response, setResponse] = useState<string>("");
  const [input, setInput] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "streaming" | "done" | "error">("idle");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    fetch('http://localhost:3001/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ input: "hello" })
    })
    .then(res => res.json())
    .then(data => console.log(data.output))
  }, [input])

  const canSubmit = useMemo(() => input.trim().length > 0 && status !== "streaming", [input, status]);

  const clearAll = useCallback(() => {
    setInput("");
    setResponse("");
    setError("");
    setStatus("idle");
  }, []);

  const submit = useCallback(async () => {
    if (!input.trim() || status === "streaming") return;

    setError("");
    setResponse("");
    setStatus("streaming");

    try {
      const res = await modelOutput(input.trim());

      res
        .on("response.refusal.delta", (event) => {
          setError((prev) => prev + event.delta);
        })
        .on("response.output_text.delta", (event) => {
          setResponse((prev) => prev + event.delta);
        })
        .on("response.output_text.done", () => {
          setStatus("done");
        });
    } catch (e) {
      setStatus("error");
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }, [input, status]);

  return (
    <main className="min-h-dvh">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(1200px_800px_at_50%_-10%,hsl(var(--primary))_0%,transparent_55%)] opacity-[0.08]" />
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14">
        <header className="mb-8 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">HITL Playground</h1>
            <Badge variant="secondary">Streaming</Badge>
          </div>
          <p className="text-muted-foreground">
            Paste a problem statement and get a streamed response. Use <kbd className="rounded-md border bg-muted px-1.5 py-0.5 text-xs">Ctrl</kbd>{" "}
            + <kbd className="rounded-md border bg-muted px-1.5 py-0.5 text-xs">Enter</kbd> to submit.
          </p>
        </header>

        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Prompt</CardTitle>
              <CardDescription>What do you want the model to help with?</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <Textarea
                placeholder="Enter a problem…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    void submit();
                  }
                }}
                className="min-h-40 resize-y"
              />
              {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
            </CardContent>
            <CardFooter className="justify-between gap-2">
              <Button variant="outline" onClick={clearAll} disabled={status === "streaming"}>
                Clear
              </Button>
              <div className="flex items-center gap-2">
                {status === "streaming" ? <Badge variant="secondary">Generating…</Badge> : null}
                {status === "done" ? <Badge variant="outline">Done</Badge> : null}
                {status === "error" ? <Badge variant="destructive">Error</Badge> : null}
                <Button onClick={() => void submit()} disabled={!canSubmit}>
                  {status === "streaming" ? "Working…" : "Submit"}
                </Button>
              </div>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader className="border-b">
              <CardTitle>Response</CardTitle>
              <CardDescription>Streamed output appears here.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <pre className="min-h-40 whitespace-pre-wrap wrap-break-word rounded-lg border bg-muted/30 p-3 text-sm leading-relaxed">
                {response || "Waiting for input…"}
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}