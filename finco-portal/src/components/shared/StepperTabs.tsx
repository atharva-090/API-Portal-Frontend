import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { useRef, useEffect } from 'react';

interface StepperTabsProps {
  steps: string[];
  activeStep: number;
  onStepClick: (step: number) => void;
}

export default function StepperTabs({ steps, activeStep, onStepClick }: StepperTabsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Scroll the active step into view whenever it changes
  useEffect(() => {
    const btn = stepRefs.current[activeStep];
    const container = containerRef.current;
    if (btn && container) {
      const btnLeft = btn.offsetLeft;
      const btnWidth = btn.offsetWidth;
      const containerWidth = container.offsetWidth;
      const scrollLeft = container.scrollLeft;

      // If the button is out of view on the right
      if (btnLeft + btnWidth > scrollLeft + containerWidth) {
        container.scrollTo({ left: btnLeft - containerWidth + btnWidth + 20, behavior: 'smooth' });
      }
      // If the button is out of view on the left
      else if (btnLeft < scrollLeft) {
        container.scrollTo({ left: btnLeft - 20, behavior: 'smooth' });
      }
    }
  }, [activeStep]);

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 0,
      padding: '0 4px',
    }}>
      {/* Left arrow */}
      <button
        onClick={() => onStepClick(Math.max(0, activeStep - 1))}
        style={{
          width: 30, height: 30, borderRadius: '50%',
          border: '1px solid #e5e7eb', backgroundColor: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', flexShrink: 0,
        }}
      >
        <ChevronLeft size={16} color="#6b7280" />
      </button>

      {/* Steps — scrollable */}
      <div
        ref={containerRef}
        className="stepper-scroll"
        style={{
          display: 'flex',
          alignItems: 'center',
          flex: 1,
          overflowX: 'auto',
          scrollbarWidth: 'none',
          gap: 0,
        }}
      >
        {steps.map((label, i) => {
          const isActive = i === activeStep;
          const isCompleted = i < activeStep;

          return (
            <button
              key={i}
              ref={el => { stepRefs.current[i] = el; }}
              onClick={() => onStepClick(i)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 16px', border: 'none',
                backgroundColor: 'transparent', cursor: 'pointer',
                whiteSpace: 'nowrap', flexShrink: 0,
                borderBottom: isActive ? '2px solid #3b5998' : '2px solid transparent',
              }}
            >
              <span style={{
                width: 24, height: 24, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 600,
                backgroundColor: isCompleted || isActive ? '#3b5998' : '#f1f5f9',
                color: isCompleted || isActive ? '#fff' : '#6b7280',
                border: isCompleted || isActive ? 'none' : '1px solid #d1d5db',
              }}>
                {isCompleted ? <Check size={13} /> : String(i + 1).padStart(2, '0')}
              </span>
              <span style={{
                fontSize: 13,
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#3b5998' : '#6b7280',
              }}>
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right arrow */}
      <button
        onClick={() => onStepClick(Math.min(steps.length - 1, activeStep + 1))}
        style={{
          width: 30, height: 30, borderRadius: '50%',
          border: '1px solid #e5e7eb', backgroundColor: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', flexShrink: 0,
        }}
      >
        <ChevronRight size={16} color="#6b7280" />
      </button>
    </div>
  );
}
