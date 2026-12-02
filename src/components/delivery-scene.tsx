import { Activity, Box, Check, CircleDot, Code2, Crosshair, Layers3, MousePointer2, Zap } from "lucide-react";

const sceneLabels = {
  discover: "Opportunity map",
  design: "Interactive prototype",
  engineer: "Release pipeline",
  evolve: "Product telemetry",
};

const releaseTasks = [
  { label: "Build", icon: Code2 },
  { label: "Test", icon: CircleDot },
  { label: "Release", icon: Box },
];

export function DeliveryScene({ stage }: { stage: keyof typeof sceneLabels }) {
  return (
    <div className="delivery-scene" data-scene={stage} aria-hidden="true">
      <span className="delivery-scene-label"><i />{sceneLabels[stage]}</span>
      <div className="delivery-scene-art">
        {stage === "discover" && <>
          <div className="delivery-radar">
            <span className="delivery-sweep" />
            <Crosshair className="delivery-radar-target" size={23} strokeWidth={1.4} />
          </div>
          <span className="delivery-coordinate delivery-coordinate-goals"><i />Goals</span>
          <span className="delivery-coordinate delivery-coordinate-users"><i />Customers</span>
          <span className="delivery-coordinate delivery-coordinate-scope"><i />Constraints</span>
        </>}
        {stage === "design" && <div className="delivery-prototype">
          <div className="delivery-prototype-plate"><i /><i /><i /><i /><i /><i /></div>
          <div className="delivery-prototype-window">
            <span className="delivery-window-bar"><i /><i /><i /></span>
            <div className="delivery-wireframe">
              <div className="delivery-wireframe-feature"><Layers3 size={25} strokeWidth={1.4} /></div>
              <span /><span /><span /><span />
            </div>
          </div>
          <span className="delivery-prototype-cursor"><MousePointer2 size={22} fill="currentColor" strokeWidth={1.3} /></span>
        </div>}
        {stage === "engineer" && <div className="delivery-pipeline">
          <span className="delivery-pipeline-track" />
          {releaseTasks.map(({ label, icon: Icon }) => (
            <div className="delivery-task" key={label}>
              <span className="delivery-task-icon"><Icon size={17} strokeWidth={1.7} /></span>
              <span>{label}</span>
              <span className="delivery-task-check"><Check size={14} strokeWidth={2.4} /></span>
            </div>
          ))}
        </div>}
        {stage === "evolve" && <div className="delivery-telemetry">
          <div className="delivery-telemetry-top"><span><Activity size={17} /> Usage signals</span><Zap size={15} /></div>
          <div className="delivery-chart"><div className="delivery-chart-trace"><i /></div></div>
          <div className="delivery-chart-axis"><span>Launch</span><span>Next release</span></div>
        </div>}
      </div>
    </div>
  );
}
