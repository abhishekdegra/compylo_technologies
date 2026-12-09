import { redirect } from "next/navigation";
import { WebsiteSectionForm } from "@/components/admin/website-section-form";
import { getAdminSession } from "@/lib/auth";
import { getSectionDefinition, websiteSectionKeys } from "@/lib/website-sections";
import { getWebsiteSections } from "@/lib/website-settings";

export default async function WebsitePage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin-compylo-technology/login");
  if (session.role !== "SUPER_ADMIN") redirect("/admin-compylo-technology/dashboard");

  const sections = await getWebsiteSections();
  const groups = [...new Set(websiteSectionKeys.map((key) => getSectionDefinition(key).group))];

  return (
    <div className="admin-content">
      <div className="admin-page-head">
        <div><p>Website configuration</p><h1>Website sections</h1><span>Choose what visitors see and edit the copy on supported sections.</span></div>
      </div>
      <p className="admin-website-help">Save each section independently. Blank copy fields use the default text. Hidden menu links leave the page available by its direct URL.</p>
      <p className="admin-website-help">Use Page content for hero copy and SEO. Use Services, Projects, Team and Careers to publish individual entries.</p>
      {groups.map((group) => (
        <section key={group} className="admin-website-group" aria-label={group}>
          <h2>{group}</h2>
          {websiteSectionKeys.filter((key) => getSectionDefinition(key).group === group).map((key) => (
            <WebsiteSectionForm key={key} sectionKey={key} initial={sections[key]} />
          ))}
        </section>
      ))}
    </div>
  );
}
