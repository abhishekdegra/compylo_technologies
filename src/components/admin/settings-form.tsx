"use client";

import { type FormEvent, useState } from "react";
import { Check, LoaderCircle } from "lucide-react";
import { SocialIcon } from "@/components/social-icon";
import type { CompanySettings } from "@/lib/content";
import { socialMeta, socialPlatforms, type SocialSettings } from "@/lib/social";

export function SettingsForm({ initial }: { initial: CompanySettings }) {
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [showSocialLinks, setShowSocialLinks] = useState(initial.showSocialLinks);
  const [social, setSocial] = useState<SocialSettings>(() => initial.social);

  function updateSocialField(platform: (typeof socialPlatforms)[number], patch: { enabled?: boolean; url?: string }) {
    setSocial((prev) => ({
      ...prev,
      [platform]: { ...prev[platform], ...patch },
    }));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("loading");
    setErrorMessage("");
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      location: String(form.get("location") ?? "").trim(),
      linkedin: social.linkedin.url.trim(),
      showSocialLinks,
      social: Object.fromEntries(
        socialPlatforms.map((platform) => [
          platform,
          { enabled: social[platform].enabled, url: social[platform].url.trim() },
        ]),
      ),
    };

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setErrorMessage(result?.message || "Could not save changes.");
        setState("error");
        return;
      }
      setState("success");
    } catch {
      setErrorMessage("Could not reach the server. Please try again.");
      setState("error");
    }
  }

  return (
    <form method="post" className="admin-settings-form" onSubmit={save}>
      <div className="admin-panel-head">
        <div>
          <h2>Company information</h2>
          <p>Keep public contact details current across the header, footer, and contact page.</p>
        </div>
      </div>
      <div className="admin-settings-grid">
        <label>
          Company name
          <input name="name" defaultValue={initial.name} required />
        </label>
        <label>
          Public email
          <input name="email" type="email" defaultValue={initial.email} autoCorrect="off" autoCapitalize="none" spellCheck={false} required />
        </label>
        <label>
          Phone number
          <input name="phone" type="tel" defaultValue={initial.phone} required />
        </label>
        <label>
          Location
          <input name="location" defaultValue={initial.location} required />
        </label>
      </div>

      <fieldset className="admin-social-fieldset">
        <legend>Social Media Profiles & Icon Visibility</legend>
        <div className="admin-social-master">
          <div>
            <strong>Show social media icons on website</strong>
            <p>Toggle all footer, contact page, and structured social links together.</p>
          </div>
          <label className="admin-switch">
            <input
              type="checkbox"
              name="showSocialLinks"
              checked={showSocialLinks}
              onChange={(event) => setShowSocialLinks(event.currentTarget.checked)}
            />
            <span>{showSocialLinks ? "Visible" : "Hidden"}</span>
          </label>
        </div>

        <div className="admin-social-grid">
          {socialPlatforms.map((platform) => {
            const meta = socialMeta[platform];
            const entry = social[platform];
            const inputId = `social-url-${platform}`;
            const toggleId = `social-enabled-${platform}`;
            return (
              <div key={platform} className={`admin-social-card${entry.enabled ? " is-enabled" : ""}`}>
                <div className="admin-social-card-head">
                  <div className="admin-social-brand">
                    <span className="admin-social-badge" aria-hidden="true">
                      <SocialIcon platform={platform} size={18} />
                    </span>
                    <div>
                      <strong>{meta.label}</strong>
                      <small>{entry.enabled ? "Shown on site" : "Hidden from site"}</small>
                    </div>
                  </div>
                  <label htmlFor={toggleId} className="admin-switch">
                    <input
                      id={toggleId}
                      type="checkbox"
                      checked={entry.enabled}
                      onChange={(event) => updateSocialField(platform, { enabled: event.currentTarget.checked })}
                    />
                    <span>Show</span>
                  </label>
                </div>
                <label htmlFor={inputId} className="admin-social-url-label">
                  Profile URL
                  <input
                    id={inputId}
                    name={`social_${platform}_url`}
                    type="url"
                    value={entry.url}
                    placeholder={meta.placeholder}
                    required={entry.enabled}
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    onChange={(event) => {
                      const nextUrl = event.currentTarget.value;
                      updateSocialField(platform, {
                        url: nextUrl,
                        enabled: nextUrl.trim() ? entry.enabled : false,
                      });
                    }}
                  />
                </label>
              </div>
            );
          })}
        </div>
      </fieldset>

      <div className="admin-form-actions">
        {state === "success" && <span role="status">Settings and social handles saved.</span>}
        {state === "error" && <span role="alert" className="is-error">{errorMessage || "Could not save changes."}</span>}
        <button type="submit" className="button" disabled={state === "loading"}>
          {state === "loading" ? <LoaderCircle className="spin" size={16} /> : state === "success" ? <Check size={16} /> : null}
          Save settings
        </button>
      </div>
    </form>
  );
}
