"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Octicon } from "@/components/ui/octicon";
import { toast } from "@/components/ui/toaster";
import { signOut } from "@/lib/actions/auth";
import { cn, safeExternalUrl } from "@/lib/utils";

interface GitHubOrgOption {
  id: number;
  login: string;
  name: string | null;
  description: string | null;
  avatar_url: string | null;
  blog: string | null;
  location: string | null;
  html_url: string;
  public_repos: number;
  role?: "admin" | "member" | null;
}

interface SyncedOrg {
  id: string;
  name: string;
  slug: string;
  description: string;
  avatar: string;
  location: string;
  website?: string;
  members: number;
  isAdmin: boolean;
}

const GITHUB_NEW_ORG_URL = "https://github.com/account/organizations/new?plan=free";

export default function OrganizationsSyncPage() {
  const [githubOrgs, setGithubOrgs] = useState<GitHubOrgOption[]>([]);
  const [syncedOrgs, setSyncedOrgs] = useState<SyncedOrg[]>([]);
  const [loading, setLoading] = useState(true);
  const [missingOrgScope, setMissingOrgScope] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Edit modal state
  const [editingOrg, setEditingOrg] = useState<SyncedOrg | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editWebsite, setEditWebsite] = useState("");
  const [pushToGitHub, setPushToGitHub] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [gitRes, orgRes] = await Promise.all([
        fetch("/api/organizations/github", { cache: "no-store" }),
        fetch("/api/organizations", { cache: "no-store" }),
      ]);

      if (gitRes.ok) {
        const gitData = (await gitRes.json()) as {
          orgs?: GitHubOrgOption[];
          missingScope?: boolean;
        };
        setGithubOrgs(Array.isArray(gitData.orgs) ? gitData.orgs : []);
        setMissingOrgScope(Boolean(gitData.missingScope));
      }

      if (orgRes.ok) {
        const orgData = (await orgRes.json()) as {
          organizations?: SyncedOrg[];
        };
        setSyncedOrgs(Array.isArray(orgData.organizations) ? orgData.organizations : []);
      }
    } catch {
      toast("Falha ao carregar dados das organizações.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const syncedSlugs = new Set(syncedOrgs.map((o) => o.slug.toLowerCase()));

  const handleSyncOrg = async (org: GitHubOrgOption) => {
    setActionLoadingId(String(org.id));
    try {
      const res = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "github_sync",
          slug: org.login,
          name: org.name || org.login,
          description: org.description || `Organização @${org.login} sincronizada com o GitHub.`,
          location: org.location || "",
          website: org.blog || "",
          avatar: org.avatar_url || "",
          pushToGitHub: false,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast(data?.error || "Erro ao sincronizar organização.");
        return;
      }

      toast(`Organização @${org.login} sincronizada com sucesso!`);
      await loadData();
    } catch {
      toast("Erro de conexão ao sincronizar organização.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDisconnectOrg = async (orgId: string, slug: string) => {
    if (!confirm(`Deseja realmente desconectar a organização @${slug} do GitFlow? Ela deixará de aparecer no diretório e no seu perfil.`)) {
      return;
    }

    setActionLoadingId(orgId);
    try {
      const res = await fetch(`/api/organizations/${encodeURIComponent(orgId)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete" }),
      });

      if (res.ok) {
        toast(`Organização @${slug} desconectada do GitFlow.`);
        setSyncedOrgs((prev) => prev.filter((o) => o.id !== orgId));
      } else {
        const data = await res.json().catch(() => null);
        toast(data?.error || "Erro ao desconectar organização.");
      }
    } catch {
      toast("Erro de conexão ao desconectar.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleOpenEdit = (org: SyncedOrg) => {
    setEditingOrg(org);
    setEditName(org.name);
    setEditDescription(org.description);
    setEditLocation(org.location);
    setEditWebsite(org.website || "");
    setPushToGitHub(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrg) return;

    if (editWebsite && !safeExternalUrl(editWebsite)) {
      toast("URL do site inválida.");
      return;
    }

    setSavingEdit(true);
    try {
      const res = await fetch(`/api/organizations/${encodeURIComponent(editingOrg.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          description: editDescription.trim(),
          location: editLocation.trim(),
          website: editWebsite.trim(),
          pushToGitHub,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast(data?.error || "Erro ao atualizar organização.");
        return;
      }

      toast("Organização atualizada com sucesso!");
      setEditingOrg(null);
      await loadData();
    } catch {
      toast("Erro ao salvar alterações.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleReconnect = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="border-b border-border-muted bg-panel">
        <div className="mx-auto max-w-5xl px-6 py-8">
          <div className="mb-5">
            <BackButton fallbackHref="/organizations" fallbackLabel="Voltar para Organizações" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-widest text-accent">
                GitHub Sync · Painel de Organizações
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
                Sincronização de Organizações
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-fg-muted">
                Gerencie quais organizações do seu GitHub estão ativas no GitFlow, desconecte aquelas que não deseja exibir ou edite perfis sincronizados.
              </p>
            </div>
            <a
              href={GITHUB_NEW_ORG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-none border border-accent bg-accent/10 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-accent transition-colors hover:bg-accent/20"
            >
              <Octicon name="plus" className="h-4 w-4" />
              Criar Org no GitHub ↗
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-8 space-y-8">
        {missingOrgScope && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-none border border-attention/50 bg-attention/10 p-4">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-fg">Permissões do GitHub necessárias</p>
              <p className="text-xs text-fg-muted">
                Reconecte sua conta GitHub para conceder permissão <code className="text-fg">admin:org</code> para listar e gerenciar suas organizações.
              </p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => void handleReconnect()}>
              Reconectar GitHub
            </Button>
          </div>
        )}

        {/* Synced Organizations in GitFlow */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-border-muted pb-3">
            <h2 className="text-base font-semibold text-fg">Organizações Sincronizadas no GitFlow ({syncedOrgs.length})</h2>
            <Button size="sm" variant="secondary" onClick={() => void loadData()} disabled={loading}>
              <Octicon name="sync" className="h-3.5 w-3.5" />
              Atualizar
            </Button>
          </div>

          {loading ? (
            <p className="text-xs text-fg-muted py-6">Carregando organizações...</p>
          ) : syncedOrgs.length === 0 ? (
            <div className="rounded-none border border-border-muted bg-panel p-8 text-center">
              <Octicon name="organization" className="h-10 w-10 text-fg-subtle mx-auto mb-3" />
              <p className="text-sm font-medium text-fg">Nenhuma organização sincronizada ainda.</p>
              <p className="text-xs text-fg-muted mt-1">Sincronize uma organização do seu GitHub abaixo para exibi-la no GitFlow.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {syncedOrgs.map((org) => {
                const isBusy = actionLoadingId === org.id;
                return (
                  <div key={org.id} className="rounded-none border border-border-muted bg-panel p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      {org.avatar ? (
                        <img
                          src={org.avatar}
                          alt={org.name}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 rounded-none border border-border-muted object-cover shrink-0"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-none border border-border-muted bg-canvas-inset">
                          <Octicon name="organization" className="h-5 w-5 text-fg-muted" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Link href={`/organizations/${encodeURIComponent(org.slug)}`} className="truncate text-sm font-semibold text-fg hover:text-accent transition-colors">
                            {org.name}
                          </Link>
                          <Badge tone="success" className="text-[10px]">Sincronizada</Badge>
                        </div>
                        <p className="truncate font-mono text-xs text-fg-muted">@{org.slug}</p>
                        <p className="mt-1 text-xs text-fg-muted line-clamp-2">{org.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border-muted pt-3 text-xs">
                      <span className="text-fg-subtle">{org.members} membro(s)</span>
                      <div className="flex items-center gap-2">
                        {org.isAdmin && (
                          <Button size="sm" variant="secondary" onClick={() => handleOpenEdit(org)}>
                            <Octicon name="pencil" className="h-3.5 w-3.5" />
                            Editar
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => void handleDisconnectOrg(org.id, org.slug)}
                          disabled={isBusy}
                          className="text-danger-fg hover:bg-danger-fg/10"
                        >
                          <Octicon name="trash" className="h-3.5 w-3.5" />
                          {isBusy ? "Desconectando..." : "Desconectar"}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Available GitHub Orgs to Sync */}
        <section className="space-y-4 pt-4">
          <div className="border-b border-border-muted pb-3">
            <h2 className="text-base font-semibold text-fg">Disponíveis no seu GitHub</h2>
            <p className="text-xs text-fg-muted mt-0.5">Organizações em que você participa no GitHub e que ainda não estão sincronizadas.</p>
          </div>

          {loading ? (
            <p className="text-xs text-fg-muted py-6">Carregando do GitHub...</p>
          ) : githubOrgs.length === 0 ? (
            <p className="text-xs text-fg-muted py-4">Nenhuma organização encontrada no seu perfil do GitHub.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {githubOrgs.map((org) => {
                const isSynced = syncedSlugs.has(org.login.toLowerCase());
                const isBusy = actionLoadingId === String(org.id);

                return (
                  <div key={org.id} className="rounded-none border border-border-muted bg-panel p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      {org.avatar_url ? (
                        <img
                          src={org.avatar_url}
                          alt={org.login}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 rounded-none border border-border-muted object-cover shrink-0"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-none border border-border-muted bg-canvas-inset">
                          <Octicon name="organization" className="h-5 w-5 text-fg-muted" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-fg">{org.name || org.login}</span>
                          {org.role === "admin" && <Badge tone="accent" className="text-[10px]">Owner</Badge>}
                        </div>
                        <p className="truncate font-mono text-xs text-fg-muted">@{org.login} · {org.public_repos} repos</p>
                        <p className="mt-1 text-xs text-fg-muted line-clamp-2">{org.description || "Sem descrição no GitHub."}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border-muted pt-3">
                      <span className="text-xs text-fg-subtle">{org.public_repos} repositório(s)</span>
                      {isSynced ? (
                        <Badge tone="success" className="text-xs">Já sincronizada</Badge>
                      ) : (
                        <Button size="sm" onClick={() => void handleSyncOrg(org)} disabled={isBusy}>
                          <Octicon name="sync" className="h-3.5 w-3.5" />
                          {isBusy ? "Sincronizando..." : "Sincronizar"}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Edit Modal */}
      {editingOrg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-none border border-border bg-panel p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-border-muted pb-3">
              <h3 className="text-base font-semibold text-fg">Editar Organização (@{editingOrg.slug})</h3>
              <button
                type="button"
                onClick={() => setEditingOrg(null)}
                className="text-fg-muted hover:text-fg cursor-pointer"
              >
                <Octicon name="x" className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-fg">Nome da Organização</label>
                <Input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-fg">Descrição</label>
                <textarea
                  required
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full resize-none rounded-none border border-border bg-canvas-inset px-3 py-2 text-sm text-fg focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-fg">Localização</label>
                  <Input
                    type="text"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-fg">Website</label>
                  <Input
                    type="url"
                    value={editWebsite}
                    onChange={(e) => setEditWebsite(e.target.value)}
                    className="h-10 text-sm"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-none border border-border-muted bg-canvas-inset p-3">
                <input
                  type="checkbox"
                  checked={pushToGitHub}
                  onChange={(e) => setPushToGitHub(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-accent"
                />
                <span className="text-xs leading-relaxed text-fg-muted">
                  Atualizar também no GitHub (<code className="text-fg">PATCH /orgs/{editingOrg.slug}</code>). Requer privilégio de Owner.
                </span>
              </label>

              <div className="flex items-center justify-end gap-3 border-t border-border-muted pt-4">
                <Button type="button" variant="secondary" onClick={() => setEditingOrg(null)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={savingEdit}>
                  {savingEdit ? "Salvando..." : "Salvar Alterações"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
