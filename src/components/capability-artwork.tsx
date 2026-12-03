import { Activity, Check, CodeXml, Cpu, Layers3, MousePointer2, Sparkles, TrendingUp } from "lucide-react";
import { ServiceIcon } from "@/components/service-icon";

export function CapabilityArtwork({ slug, icon }: { slug: string; icon: string }) {
  switch (slug) {
    case "web-engineering":
      return (
        <span className="capability-art" data-art="web" aria-hidden="true">
          <span className="capability-art-glow" />
          <span className="capability-browser">
            <span className="capability-browser-bar"><i /><i /><i /><b /></span>
            <span className="capability-browser-body">
              <span className="capability-browser-copy"><i /><i /><i /><b /></span>
              <span className="capability-browser-hero"><span className="capability-hero-pulse" /></span>
            </span>
            <span className="capability-browser-footer"><i /><i /><i /></span>
          </span>
          <span className="capability-pill capability-status-pill"><span className="capability-live-dot" /><span>99 LCP</span></span>
          <span className="capability-code"><CodeXml size={19} /><b /></span>
        </span>
      );
    case "mobile-applications":
      return (
        <span className="capability-art" data-art="mobile" aria-hidden="true">
          <span className="capability-art-glow" />
          <span className="capability-device-back" />
          <span className="capability-device">
            <i /><i /><i /><b />
          </span>
          <span className="capability-pill capability-mobile-pill"><Activity size={13} /><span>60 fps</span></span>
          <span className="capability-notification"><Check size={17} /><b /></span>
        </span>
      );
    case "ai-automation":
      return (
        <span className="capability-art" data-art="automation" aria-hidden="true">
          <span className="capability-art-glow" />
          <span className="capability-flow">
            <span className="capability-flow-rail"><i /></span>
            <span className="capability-flow-node"><Layers3 size={16} /></span>
            <span className="capability-flow-core"><Sparkles size={20} /></span>
            <span className="capability-flow-node"><Check size={16} /></span>
          </span>
        </span>
      );
    case "cloud-devops":
      return (
        <span className="capability-art" data-art="cloud" aria-hidden="true">
          <span className="capability-art-glow" />
          <span className="capability-servers">
            <span><Cpu size={12} /><i /><b /></span>
            <span><Cpu size={12} /><i /><b /></span>
            <span><Cpu size={12} /><i /><b /></span>
          </span>
          <span className="capability-pill capability-cloud-pill"><span className="capability-live-dot" /><span>99.9%</span></span>
        </span>
      );
    case "product-design":
      return (
        <span className="capability-art" data-art="design" aria-hidden="true">
          <span className="capability-art-glow" />
          <span className="capability-swatches"><i /><i /><i /></span>
          <span className="capability-design-cursor"><MousePointer2 size={15} /></span>
        </span>
      );
    case "digital-growth":
      return (
        <span className="capability-art" data-art="growth" aria-hidden="true">
          <span className="capability-art-glow" />
          <span className="capability-chart"><i /><i /><i /><i /><i /></span>
          <span className="capability-pill capability-growth-pill"><TrendingUp size={13} /><span>+3.4×</span></span>
        </span>
      );
    default:
      return (
        <span className="capability-art" data-art="custom" aria-hidden="true">
          <span className="capability-art-glow" />
          <span className="capability-custom-mark"><ServiceIcon name={icon} size={30} /></span>
        </span>
      );
  }
}
