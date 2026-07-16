"use client";

import { useRef } from "react";
import type { ObservatoryStep } from "./observatory-steps";
import styles from "./step-rail.module.css";

interface StepRailProps {
  steps: ObservatoryStep[];
  activeIndex: number;
  onChange: (index: number) => void;
  label: string;
}

export function StepRail({ steps, activeIndex, onChange, label }: StepRailProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function focusAndSelect(index: number) {
    const clamped = Math.max(0, Math.min(steps.length - 1, index));
    onChange(clamped);
    buttonRefs.current[clamped]?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        focusAndSelect(index + 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        focusAndSelect(index - 1);
        break;
      case "Home":
        event.preventDefault();
        focusAndSelect(0);
        break;
      case "End":
        event.preventDefault();
        focusAndSelect(steps.length - 1);
        break;
      default:
        break;
    }
  }

  const activeStep = steps[activeIndex];

  return (
    <div className={styles.rail}>
      <div className={styles.tabs} role="tablist" aria-label={label}>
        {steps.map((step, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={step.id}
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`step-tab-${step.id}`}
              aria-selected={isActive}
              aria-controls={`step-panel-${step.id}`}
              tabIndex={isActive ? 0 : -1}
              className={styles.tab}
              data-active={isActive}
              onClick={() => onChange(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span className={styles.tabNumber} aria-hidden="true">
                {index + 1}
              </span>
              <span className={styles.tabTitle}>{step.title}</span>
            </button>
          );
        })}
      </div>
      {activeStep ? (
        <p
          role="tabpanel"
          id={`step-panel-${activeStep.id}`}
          aria-labelledby={`step-tab-${activeStep.id}`}
          className={styles.detail}
        >
          {activeStep.detail}
        </p>
      ) : null}
      <div className={styles.nav}>
        <button
          type="button"
          onClick={() => focusAndSelect(activeIndex - 1)}
          disabled={activeIndex === 0}
          className={styles.navButton}
        >
          ← Previous step
        </button>
        <button
          type="button"
          onClick={() => focusAndSelect(activeIndex + 1)}
          disabled={activeIndex === steps.length - 1}
          className={styles.navButton}
        >
          Next step →
        </button>
      </div>
    </div>
  );
}
