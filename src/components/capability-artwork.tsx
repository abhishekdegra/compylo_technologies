import { Check, CodeXml, Layers3, Sparkles } from "lucide-react";
import { ServiceIcon } from "@/components/service-icon";

export function CapabilityArtwork({ slug, icon }: { slug: string; icon: string }) {
  switch (slug) {
    case "web-engineering":
      return (
        <span className="capability-art" data-art="web" aria-hidden="true">
          <span className="capability-browser">
            <span className="capability-browser-bar"><i /><i /><i /><b /></span>
            <span className="capability-browser-body">
              <span className="capability-browser-copy"><i /><i /><i /><b /></span>
              <span className="capability-browser-hero" />
            </span>
            <span className="capability-browser-footer"><i /><i /><i /></span>
          </span>
          <span className="capability-code"><CodeXml size={20} /><b /></span>
        </span>
      );
    case "mobile-applications":
      return (
        <span className="capability-art" data-art="mobile" aria-hidden="true">
          <span className="capability-device-back" />
          <span className="capability-device">
            <i /><i /><i /><b />
          </span>
          <span className="capability-notification"><Check size={17} /><b /></span>
        </span>
      );
    case "ai-automation":
      return (
        <span className="capability-art" data-art="automation" aria-hidden="true">
          <span className="capability-flow">
            <span><Layers3 size={17} /></span><span><Sparkles size={20} /></span><span><Check size={17} /></span>
          </span>
        </span>
      );
    case "cloud-devops":
      return (
        <span className="capability-art" data-art="cloud" aria-hidden="true">
          <span className="capability-servers"><span><i /><b /></span><span><i /><b /></span><span><i /><b /></span></span>
        </span>
      );
    case "product-design":
      return (
        <span className="capability-art" data-art="design" aria-hidden="true">
          <span className="capability-swatches"><i /><i /><i /></span>
        </span>
      );
    case "digital-growth":
      return (
        <span className="capability-art" data-art="growth" aria-hidden="true">
          <span className="capability-chart"><i /><i /><i /><i /><i /></span>
        </span>
      );
    default:
      return <span className="capability-art" data-art="custom" aria-hidden="true"><span className="capability-custom-mark"><ServiceIcon name={icon} size={30} /></span></span>;
  }
}
