"use client";

import { useState } from "react";
import Link from "next/link";
import { Octicon } from "@/components/ui/octicon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { DeveloperExperience } from "@/lib/developers";
import { formatExperiencePeriod } from "@/lib/profile-constants";

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  headline: string;
  location: string;
  avatar: string;
  coverImage: string;
  bio: string;
  followers: number;
  connections: number;
  repositories: number;
  xp: number;
  openToWork: boolean;
  workMode: string;
  workLocation: string;
  skills: string[];
  experience: DeveloperExperience[];
  projects: Array<{
    id: string;
    name: string;
    description: string;
    stars: number;
    forks: number;
    language: string;
  }>;
}

interface ProfileTemplateProps {
  user: UserProfile;
  isOwnProfile?: boolean;
}

const SUGGESTED_PAGES = [
  {
    id: "1",
    name: "React Developers",
    followers: "2.1M",
    avatar:
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=100&h=100&fit=crop",
  },
  {
    id: "2",
    name: "TypeScript",
    followers: "1.8M",
    avatar:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=100&h=100&fit=crop",
  },
];

const SUGGESTED_CONNECTIONS = [
  {
    id: "1",
    name: "Sarah Chen",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    headline: "Senior Frontend Engineer at Meta",
    degree: "2º",
  },
  {
    id: "2",
    name: "Marcus Johnson",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    headline: "Tech Lead @ Stripe",
    degree: "3º",
  },
  {
    id: "3",
    name: "Elena Rodriguez",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    headline: "DevOps Engineer at AWS",
    degree: "1º",
  },
];

export function ProfileTemplate({
  user,
  isOwnProfile = false,
}: ProfileTemplateProps) {
  const [activeFilter, setActiveFilter] = useState<"posts" | "images">("posts");

  const posts = [
    {
      id: "1",
      author: user.name,
      authorAvatar: user.avatar,
      timestamp: "2h",
      content:
        "Acabei de lançar uma nova arquitetura para React 19 focada em server actions e TypeScript.",
      media: {
        type: "carousel",
        current: 1,
        total: 3,
        image:
          "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=500&fit=crop",
      },
      likes: 142,
      comments: 23,
      shares: 8,
      impressions: "4.2K",
    },
    {
      id: "2",
      author: user.name,
      authorAvatar: user.avatar,
      timestamp: "1d",
      content:
        "Dica rápida: use `useMemo` apenas quando a computação é realmente cara.",
      media: null,
      likes: 89,
      comments: 12,
      shares: 3,
      impressions: "1.8K",
    },
  ];

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-[1200px] mx-auto px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <div className="bg-panel rounded-none border overflow-hidden">
              <div className="relative h-48 overflow-hidden">
                <img
                  src={user.coverImage}
                  alt=""
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-panel/60 to-transparent" />
                {isOwnProfile && (
                  <button
                    type="button"
                    aria-label="Editar capa"
                    className="absolute top-3 right-3 px-3 py-1.5 bg-panel/90 backdrop-blur-sm rounded-none text-sm font-medium text-fg hover:bg-panel transition-colors border border-border/50 cursor-pointer"
                  >
                    <Octicon name="pencil" className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="px-4 pb-5 pt-3 sm:px-6 sm:pb-6 sm:pt-4">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
                  <div className="relative z-10 shrink-0 self-start -mt-14 sm:-mt-20">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-24 w-24 sm:h-32 sm:w-32 rounded-full border-4 border-panel object-cover shadow-lg bg-panel"
                    />
                    <button
                      type="button"
                      aria-label="Copiar link do perfil"
                      className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center bg-panel rounded-full shadow-md cursor-pointer hover:bg-panel-hover border border-border/50 transition-colors"
                    >
                      <Octicon name="link" className="h-3.5 w-3.5 text-fg-muted" />
                    </button>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h1 className="text-xl sm:text-2xl font-bold text-fg break-words">
                            {user.name}
                          </h1>
                          <Badge tone="accent" className="text-[11px] shrink-0">
                            VERIFICADO
                          </Badge>
                        </div>

                        <p className="text-sm text-fg-muted mt-1 leading-relaxed">
                          {user.headline}
                        </p>

                        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-fg-muted mt-1.5">
                          <span>{user.location}</span>
                          <span aria-hidden="true">·</span>
                          <Link
                            href="/settings/account"
                            className="text-accent hover:underline"
                          >
                            Informações de contato
                          </Link>
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2.5 text-xs sm:text-sm">
                          <span className="text-fg font-semibold tabular-nums">
                            {user.followers.toLocaleString("en-US")}{" "}
                            <span className="font-normal text-fg-muted">
                              seguidores
                            </span>
                          </span>
                          <span className="text-fg font-semibold tabular-nums">
                            {user.connections.toLocaleString("en-US")}{" "}
                            <span className="font-normal text-fg-muted">
                              conexões
                            </span>
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-label="Mais opções"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-none text-fg-muted hover:bg-panel-hover hover:text-fg transition-colors cursor-pointer"
                      >
                        <Octicon name="kebabHorizontal" className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {isOwnProfile ? (
                  <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-border-muted">
                    <Button
                      variant="primary"
                      className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap"
                    >
                      <Octicon name="pencil" className="h-3.5 w-3.5 shrink-0" />
                      Editar perfil
                    </Button>
                    <Button
                      variant="secondary"
                      className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap"
                    >
                      <Octicon name="plus" className="h-3.5 w-3.5 shrink-0" />
                      Adicionar seção
                    </Button>
                    <Button
                      variant="secondary"
                      className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap"
                    >
                      <Octicon name="link" className="h-3.5 w-3.5 shrink-0" />
                      Adicionar botão personalizado
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-border-muted">
                    <Button
                      variant="primary"
                      className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap"
                    >
                      <Octicon name="plus" className="h-3.5 w-3.5 shrink-0" />
                      Seguir
                    </Button>
                    <Button
                      variant="secondary"
                      className="h-9 grow sm:grow-0 px-3.5 text-xs font-semibold rounded-none whitespace-nowrap"
                    >
                      <Octicon name="mail" className="h-3.5 w-3.5 shrink-0" />
                      Mensagem
                    </Button>
                  </div>
                )}

                {user.openToWork && (
                  <div className="mt-4 p-4 rounded-none bg-accent-subtle/30 border border-accent/20">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold text-fg">
                          Buscando emprego
                        </p>
                        <p className="text-xs text-fg-muted mt-1">
                          Apenas recrutadores · {user.workMode} ·{" "}
                          {user.workLocation}
                        </p>
                        <Link
                          href="/jobs"
                          className="text-xs text-accent hover:underline mt-1 inline-block"
                        >
                          Exibir detalhes
                        </Link>
                      </div>
                      {isOwnProfile && (
                        <button
                          type="button"
                          aria-label="Editar preferências de trabalho"
                          className="p-1 hover:bg-accent/10 rounded-none cursor-pointer"
                        >
                          <Octicon name="pencil" className="h-4 w-4 text-fg-muted" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-panel rounded-none border p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {user.skills.map((skill) => (
                  <Badge key={skill} tone="default" className="text-xs">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="bg-panel rounded-none border p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">About</h3>
              <p className="text-sm text-fg-muted leading-relaxed">{user.bio}</p>
            </div>

            {user.experience.length > 0 && (
              <div className="bg-panel rounded-none border p-4">
                <h3 className="text-sm font-semibold text-fg mb-3">Experience</h3>
                <div className="space-y-4">
                  {user.experience.map((exp, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-none bg-accent-emphasis flex items-center justify-center">
                        <Octicon name="repo" className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-fg">
                          {exp.role}
                        </h4>
                        <p className="text-xs text-accent font-medium">
                          {exp.company}
                        </p>
                        <p className="text-xs text-fg-muted mt-0.5">
                          {formatExperiencePeriod(
                            exp.startDate,
                            exp.endDate,
                            exp.isCurrent,
                          )}
                        </p>
                        <p className="text-xs text-fg-muted mt-2 line-clamp-2">
                          {exp.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isOwnProfile && (
              <div className="bg-panel rounded-none border p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-fg">
                    Sugestões para você
                  </h3>
                  <span className="text-xs text-fg-muted flex items-center gap-1">
                    <Octicon name="eye" className="h-3 w-3" />
                    Exibido apenas a você
                  </span>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-none hover:bg-panel-hover cursor-pointer bg-canvas-inset">
                  <div className="p-2 rounded-full bg-accent/10">
                    <Octicon name="sparkle" className="h-5 w-5 text-accent" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-fg">
                      Destaque seu perfil
                    </p>
                    <p className="text-xs text-fg-muted mt-0.5">
                      Aumente sua visibilidade na comunidade
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    className="h-8 px-3 text-xs font-medium rounded-none"
                  >
                    Experimentar
                  </Button>
                </div>
              </div>
            )}

            {isOwnProfile && (
              <div className="bg-panel rounded-none border p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-fg">Analytics</h3>
                  <span className="text-xs text-fg-muted flex items-center gap-1">
                    <Octicon name="eye" className="h-3 w-3" />
                    Exibido apenas a você
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-fg tabular-nums">142</p>
                    <p className="text-xs text-fg-muted">
                      Visualizações do perfil
                    </p>
                    <p className="text-[10px] text-fg-subtle">Últimos 28 dias</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-fg tabular-nums">89</p>
                    <p className="text-xs text-fg-muted">Apareceu em buscas</p>
                    <p className="text-[10px] text-fg-subtle">Últimos 28 dias</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-fg tabular-nums">23</p>
                    <p className="text-xs text-fg-muted">Postagens</p>
                    <p className="text-[10px] text-fg-subtle">Últimos 28 dias</p>
                  </div>
                </div>

                <Link
                  href="/feed"
                  className="block text-center text-xs text-accent hover:underline mt-4"
                >
                  Exibir tudo →
                </Link>
              </div>
            )}

            <div className="bg-panel rounded-none border overflow-hidden">
              <div className="p-4 border-b border-border-muted">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-fg">
                      {user.followers.toLocaleString("en-US")} seguidores
                    </p>
                    <p className="text-xs text-fg-muted">+42 esta semana</p>
                  </div>
                  {isOwnProfile && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="primary"
                        className="h-9 px-4 text-sm font-medium rounded-none"
                      >
                        Criar publicação
                      </Button>
                      <button
                        type="button"
                        aria-label="Editar publicações"
                        className="p-2 hover:bg-panel-hover rounded-none text-fg-muted cursor-pointer"
                      >
                        <Octicon name="pencil" className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1 mt-4">
                  <button
                    type="button"
                    onClick={() => setActiveFilter("posts")}
                    className={cn(
                      "px-4 py-2 text-sm font-medium rounded-none transition-colors cursor-pointer",
                      activeFilter === "posts"
                        ? "bg-accent-emphasis text-white"
                        : "text-fg-muted hover:bg-panel-hover"
                    )}
                  >
                    Publicações
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFilter("images")}
                    className={cn(
                      "px-4 py-2 text-sm font-medium rounded-none transition-colors cursor-pointer",
                      activeFilter === "images"
                        ? "bg-accent-emphasis text-white"
                        : "text-fg-muted hover:bg-panel-hover"
                    )}
                  >
                    Imagens
                  </button>
                </div>
              </div>

              <div className="divide-y divide-border-muted">
                {posts.map((post) => (
                  <div key={post.id} className="p-4">
                    <div className="flex items-start gap-3">
                      <img
                        src={post.authorAvatar}
                        alt=""
                        className="h-12 w-12 rounded-full"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-fg">
                            {post.author}
                          </p>
                          <span className="text-xs text-fg-muted">
                            · {post.timestamp}
                          </span>
                        </div>
                        <p className="text-sm text-fg-muted mt-1 line-clamp-3">
                          {post.content}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Mais opções"
                        className="p-1 hover:bg-panel-hover rounded-none text-fg-muted cursor-pointer"
                      >
                        <Octicon name="kebabHorizontal" className="h-4 w-4" />
                      </button>
                    </div>

                    {post.media && (
                      <div className="mt-4 relative">
                        <div className="relative h-64 rounded-none overflow-hidden border border-border-muted">
                          <img
                            src={post.media.image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/60 rounded-none text-xs text-white">
                            {post.media.current} / {post.media.total}
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label="Imagem anterior"
                          className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-panel/90 rounded-full shadow hover:bg-panel border border-border/50 cursor-pointer"
                        >
                          <Octicon name="chevronLeft" className="h-4 w-4 text-fg" />
                        </button>
                        <button
                          type="button"
                          aria-label="Próxima imagem"
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-panel/90 rounded-full shadow hover:bg-panel border border-border/50 cursor-pointer"
                        >
                          <Octicon
                            name="chevronRight"
                            className="h-4 w-4 text-fg"
                          />
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border-muted">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          className="flex items-center gap-1.5 text-sm text-fg-muted hover:text-accent cursor-pointer"
                        >
                          <Octicon name="thumbsup" className="h-5 w-5" />
                          Curtir
                        </button>
                        <button
                          type="button"
                          className="flex items-center gap-1.5 text-sm text-fg-muted hover:text-accent cursor-pointer"
                        >
                          <Octicon name="comment" className="h-5 w-5" />
                          Comentar
                        </button>
                        <button
                          type="button"
                          className="flex items-center gap-1.5 text-sm text-fg-muted hover:text-accent cursor-pointer"
                        >
                          <Octicon name="reply" className="h-5 w-5" />
                          Compartilhar
                        </button>
                        <button
                          type="button"
                          className="flex items-center gap-1.5 text-sm text-fg-muted hover:text-accent cursor-pointer"
                        >
                          <Octicon name="send" className="h-5 w-5" />
                          Enviar
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-fg-muted">
                        <span className="font-semibold text-fg">{post.likes}</span>{" "}
                        curtidas ·{" "}
                        <span className="font-semibold text-fg">
                          {post.comments}
                        </span>{" "}
                        comentários
                      </span>
                      <Link
                        href="/feed"
                        className="text-xs text-fg-muted hover:text-accent"
                      >
                        {post.impressions} impressões · Ver análise
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-panel rounded-none border p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-fg">
                  Idioma do perfil
                </h3>
                {isOwnProfile && (
                  <button
                    type="button"
                    aria-label="Editar idioma"
                    className="p-1 hover:bg-panel-hover rounded-none text-fg-muted cursor-pointer"
                  >
                    <Octicon name="pencil" className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="text-sm text-fg-muted mt-2">Português (Brasil)</p>
            </div>

            <div className="bg-panel rounded-none border p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-fg">
                  Perfil público e URL
                </h3>
                {isOwnProfile && (
                  <button
                    type="button"
                    aria-label="Editar URL"
                    className="p-1 hover:bg-panel-hover rounded-none text-fg-muted cursor-pointer"
                  >
                    <Octicon name="pencil" className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="mt-2 p-2 rounded-none bg-canvas-inset">
                <p className="text-xs text-fg-muted truncate">
                  gitflow.dev/in/{user.username}
                </p>
              </div>
            </div>

            <div className="bg-panel rounded-none border p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">
                Quem seus visitantes também viram
              </h3>
              <div className="space-y-3">
                {SUGGESTED_CONNECTIONS.slice(0, 2).map((person) => (
                  <div key={person.id} className="flex items-start gap-3">
                    <img
                      src={person.avatar}
                      alt=""
                      className="h-12 w-12 rounded-full"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-fg truncate">
                        {person.name}
                      </p>
                      <p className="text-xs text-fg-muted line-clamp-2">
                        {person.headline}
                      </p>
                      <span className="text-xs text-fg-subtle">
                        {person.degree}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-panel rounded-none border p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">
                Pessoas que talvez você conheça
              </h3>
              <div className="space-y-4">
                {SUGGESTED_CONNECTIONS.map((person) => (
                  <div key={person.id} className="flex items-start gap-3">
                    <img
                      src={person.avatar}
                      alt=""
                      className="h-12 w-12 rounded-full"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-fg truncate">
                        {person.name}
                      </p>
                      <p className="text-xs text-fg-muted line-clamp-2">
                        {person.headline}
                      </p>
                      <span className="text-xs text-fg-subtle">
                        {person.degree}
                      </span>
                      <Button
                        variant="secondary"
                        className="mt-2 h-8 px-3 text-xs font-medium rounded-none w-full"
                      >
                        <Octicon name="plus" className="h-3 w-3 mr-1" />
                        Conectar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-panel rounded-none border p-4">
              <h3 className="text-sm font-semibold text-fg mb-3">
                Você talvez goste
              </h3>
              <div className="space-y-3">
                {SUGGESTED_PAGES.map((page) => (
                  <div key={page.id} className="flex items-start gap-3">
                    <img
                      src={page.avatar}
                      alt=""
                      className="h-12 w-12 rounded-none"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-fg truncate">
                        {page.name}
                      </p>
                      <p className="text-xs text-fg-subtle">
                        {page.followers} seguidores
                      </p>
                      <Button
                        variant="secondary"
                        className="mt-2 h-8 px-3 text-xs font-medium rounded-none w-full"
                      >
                        Seguir
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-panel rounded-none border overflow-hidden">
              <div className="h-48 bg-gradient-to-br from-accent-emphasis to-accent flex items-center justify-center">
                <div className="text-center text-white px-4">
                  <Octicon name="briefcase" className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm font-semibold">Premium</p>
                  <p className="text-xs mt-1 opacity-90">
                    Destaque seu perfil hoje
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
