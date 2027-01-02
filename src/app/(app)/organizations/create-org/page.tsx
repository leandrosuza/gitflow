"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Octicon } from "@/components/ui/octicon";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

export default function CreateOrganizationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [website, setWebsite] = useState("");
  const [avatar, setAvatar] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [topics, setTopics] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !slug.trim()) {
      toast("Nome e slug são obrigatórios");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "gitflow",
          name: name.trim(),
          slug: slug.trim().toLowerCase(),
          description: description.trim(),
          location: location.trim(),
          website: website.trim(),
          avatar: avatar.trim(),
          coverImage: coverImage.trim(),
          topics: topics.split(",").map(t => t.trim()).filter(Boolean),
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast(data?.error || "Erro ao criar organização");
        return;
      }

      toast("Organização criada com sucesso!");
      router.push(`/organizations/${encodeURIComponent(slug.trim().toLowerCase())}`);
    } catch {
      toast("Erro de conexão ao criar organização");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="border-b border-border-muted bg-panel">
        <div className="mx-auto max-w-3xl px-6 py-8">
          <div className="mb-5">
            <BackButton fallbackHref="/organizations" fallbackLabel="Voltar para Organizações" />
          </div>

          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-widest text-accent">
              GitFlow · Organizações
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
              Criar Nova Organização
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-fg-muted">
              Crie uma organização no GitFlow para gerenciar equipes, projetos e colaborações.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-fg">Nome da Organização *</label>
            <Input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: React Developers"
              className="h-10"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-fg">Slug (URL) *</label>
            <div className="flex">
              <span className="inline-flex items-center rounded-none border border-r border-border-muted bg-canvas-inset px-3 text-sm text-fg-muted">
                gitflow.dev/organizations/
              </span>
              <Input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                placeholder="react-developers"
                className="h-10 rounded-none-l-none"
              />
            </div>
            <p className="text-xs text-fg-muted">Apenas letras minúsculas, números e hífens.</p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-fg">Descrição</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o propósito da organização..."
              className="w-full resize-none rounded-none border border-border bg-canvas-inset px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-fg">Localização</label>
              <Input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex: São Paulo, Brasil"
                className="h-10"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-fg">Website</label>
              <Input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://example.com"
                className="h-10"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-fg">URL do Avatar</label>
              <Input
                type="url"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="https://example.com/avatar.png"
                className="h-10"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-fg">URL da Capa</label>
              <Input
                type="url"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://example.com/cover.png"
                className="h-10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-fg">Tópicos (separados por vírgula)</label>
            <Input
              type="text"
              value={topics}
              onChange={(e) => setTopics(e.target.value)}
              placeholder="React, TypeScript, Open Source"
              className="h-10"
            />
            <p className="text-xs text-fg-muted">Ex: React, TypeScript, Open Source</p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-muted">
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push("/organizations")}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Criando..." : "Criar Organização"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
