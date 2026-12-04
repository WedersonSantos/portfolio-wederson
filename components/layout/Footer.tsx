"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { profile } from "@/data/profile";
import { Icon } from "@/components/ui/Icon";
import { FooterWordmark } from "@/components/ui/FooterWordmark";

const footerNavigation = [
  { label: "Início", href: "/#inicio" },
  { label: "Cases", href: "/#projetos" },
  { label: "Sobre", href: "/#sobre" },
  { label: "Processo", href: "/#processo" },
  { label: "Stack", href: "/#stack" },
  { label: "Experiência", href: "/#experiencia" },
  { label: "Contato", href: "/#contato" },
] as const;

const socialLinks = [
  { label: "GitHub", handle: "@WedersonSantos", href: profile.github, icon: "github" as const },
  { label: "LinkedIn", handle: "wederson-ferreira", href: profile.linkedin, icon: "linkedin" as const },
  { label: "WhatsApp", handle: "(34) 99106-4161", href: profile.whatsapp, icon: "whatsapp" as const },
];

export function Footer() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopyEmail() {
    let success = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(profile.email);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = profile.email;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        success = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        success = false;
      }
    }

    if (success) {
      setCopied(true);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <footer className="site-footer">
      <div className="container footer-shell">
        <div className="footer-grid">
          <div className="footer-contact-col">
            <h2 className="footer-heading">Entre em contato</h2>
            <p className="footer-lead">
              Aberto a oportunidades em back-end, automação, APIs e dados. Envie uma mensagem direta ou copie meu e-mail.
            </p>
            <div className="footer-email-actions">
              <a className="footer-email-link" href={`mailto:${profile.email}`}>
                <span>{profile.email}</span>
                <Icon name="arrowUpRight" />
              </a>
              <button
                type="button"
                className={`footer-copy-btn${copied ? " is-copied" : ""}`}
                onClick={handleCopyEmail}
                aria-label={copied ? "E-mail copiado" : "Copiar endereço de e-mail"}
                title={copied ? "E-mail copiado" : "Copiar e-mail"}
              >
                <Icon name={copied ? "check" : "copy"} />
              </button>
              <span className="footer-copy-status" role="status" aria-live="polite">
                {copied ? "E-mail copiado" : ""}
              </span>
            </div>
          </div>

          <nav className="footer-col" aria-label="Navegação do rodapé">
            <h3 className="footer-col-title">NAVEGAÇÃO</h3>
            <ul className="footer-list">
              {footerNavigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-col">
            <h3 className="footer-col-title">REDES SOCIAIS</h3>
            <ul className="footer-social-list">
              {socialLinks.map((social) => (
                <li key={social.label}>
                  <a href={social.href} target="_blank" rel="noopener noreferrer">
                    <Icon name={social.icon} />
                    <span className="footer-social-text">
                      <strong>{social.label}</strong>
                      <span>{social.handle}</span>
                    </span>
                    <Icon name="arrowUpRight" className="footer-social-arrow" />
                    <span className="sr-only">(abre em nova aba)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <FooterWordmark />

        <div className="footer-bottom">
          <p className="footer-copyright">© {new Date().getFullYear()} {profile.name}</p>
          <p className="footer-meta">Demonstrações com dados fictícios · Uberlândia, MG</p>
          <a className="back-top" href="#conteudo" aria-label="Voltar ao início do conteúdo">
            <Icon name="up" />
          </a>
        </div>
      </div>
    </footer>
  );
}
