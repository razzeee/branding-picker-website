"use client";

import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { fetchFlathubApp, parseFlathubInput } from "@/lib/flathubUtils";
import { getLuminance, readPixels } from "@/lib/colorUtils";
import { Color, FlathubApp } from "@/lib/types";
import BrandingPreview from "@/components/BrandingPreview";
import { Icon } from "@/components/Controls";

export interface Source {
  url: string;
  name: string;
  app?: FlathubApp;
  pixels: Color[];
  luminances: number[];
}

export default function Home() {
  const [source, setSource] = useState<Source>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const request = useRef(0);

  async function load(value: string | File, update = true) {
    const id = ++request.current;
    setLoading(true);
    setError("");
    try {
      let url = "/daybreak.svg",
        name = "Daybreak",
        app: FlathubApp | undefined;
      if (typeof value !== "string") {
        if (!value.type.startsWith("image/") || value.size > 10 * 1024 * 1024)
          throw new Error("Choose an image up to 10 MB.");
        name = value.name;
        url = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Cannot read this file."));
          reader.readAsDataURL(value);
        });
      } else if (value) {
        const appId = parseFlathubInput(value);
        if (!appId)
          throw new Error(
            "Enter a Flathub URL or an app ID such as org.gnome.Loupe.",
          );
        app = await fetchFlathubApp(appId);
        if (!app.icon) throw new Error("This app has no icon on Flathub.");
        url = app.icon;
        name = app.name;
      }
      const pixels = await readPixels(url);
      if (id !== request.current) return;
      setSource({
        url,
        name,
        app,
        pixels,
        luminances: pixels.map(getLuminance),
      });
      if (input.current) input.current.value = app?.id || "";
      if (update) {
        const next = new URL(location.href);
        if (app) next.searchParams.set("app", app.id);
        else next.searchParams.delete("app");
        if (next.href !== location.href) history.pushState(null, "", next);
      }
    } catch (err) {
      if (id === request.current)
        setError(
          err instanceof Error && !(err instanceof DOMException)
            ? err.message
            : "Could not read the icon. Try another image.",
        );
    } finally {
      if (id === request.current) setLoading(false);
    }
  }

  useEffect(() => {
    function restore() {
      const value = new URL(location.href).searchParams.get("app") || "";
      if (input.current) input.current.value = value;
      void load(value, false);
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  const picker = (
    <section className="source space-y-4">
      <h2>App icon</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void load(input.current!.value.trim());
        }}
      >
        <label htmlFor="app">Load from Flathub</label>
        <div className="mt-2 flex gap-2">
          <input
            id="app"
            className="flex-1 min-w-0"
            ref={input}
            placeholder="App ID or Flathub URL"
            required
          />
          <button className="primary" disabled={loading}>
            {loading ? "Loading…" : "Load"}
          </button>
        </div>
      </form>
      <input
        type="file"
        accept="image/*"
        hidden
        ref={file}
        onChange={(e) => {
          const image = e.target.files?.[0];
          if (image) void load(image);
          e.target.value = "";
        }}
      />
      <button
        className="drop"
        onClick={() => file.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const image = e.dataTransfer.files[0];
          if (image) void load(image);
        }}
      >
        <Icon name="upload" />
        Upload or drop an image
      </button>
      {error && <p role="alert">{error}</p>}
      {source && (
        <div className="flex items-center gap-3">
          <Image
            unoptimized
            src={source.url}
            width={44}
            height={44}
            alt=""
            className="size-11 object-contain"
          />
          <div className="min-w-0 flex-1">
            <strong className="block truncate">{source.name}</strong>
            <small className="block truncate">
              {source.app?.id ||
                (source.url.startsWith("/") ? "Example icon" : "Local image")}
            </small>
          </div>
          {source.url !== "/daybreak.svg" && (
            <button onClick={() => load("")}>Clear</button>
          )}
        </div>
      )}
    </section>
  );
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between gap-3">
          <h1 className="flex items-center gap-3">
            <Image src="/icon.svg" unoptimized width={36} height={36} alt="" />
            Branding picker
          </h1>
          <a
            href="https://www.freedesktop.org/software/appstream/docs/chap-Metadata.html#tag-branding"
            target="_blank"
            rel="noreferrer"
          >
            AppStream docs <Icon name="external" />
          </a>
        </div>
      </header>
      <main className="wrap workspace">
        {picker}
        {source ? (
          <BrandingPreview key={source.url} source={source} />
        ) : (
          <p role="status">
            {loading
              ? "Reading icon…"
              : "Load an app or upload an icon to preview its colors."}
          </p>
        )}
      </main>
    </>
  );
}
