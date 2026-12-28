'use client';

import { Check, Play, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { heroSkills } from '@/config/hero-skills';

type Stage = 'idle' | 'explore' | 'approval' | 'workers' | 'review' | 'complete';
type WorkerKey = 'api' | 'ui' | 'tests';
type WorkerState = 'queued' | 'working' | 'done';

const workers = [
  { key: 'api', duration: 1800, reducedDuration: 320 },
  { key: 'ui', duration: 2400, reducedDuration: 420 },
  { key: 'tests', duration: 3000, reducedDuration: 520 },
] as const;

const stages = [
  { key: 'explore', index: 0 },
  { key: 'approve', index: 1 },
  { key: 'workers', index: 2 },
  { key: 'review', index: 3 },
] as const;

const stageIndex: Record<Stage, number> = {
  idle: -1, explore: 0, approval: 1, workers: 2, review: 3, complete: 4,
};

const initialWorkers: Record<WorkerKey, WorkerState> = { api: 'queued', ui: 'queued', tests: 'queued' };

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function TeamWorkflow() {
  const t = useTranslations('SkillExamples.team');
  const [stage, setStage] = useState<Stage>('idle');
  const [workerStates, setWorkerStates] = useState<Record<WorkerKey, WorkerState>>(initialWorkers);
  const runRef = useRef<HTMLButtonElement>(null);
  const approveRef = useRef<HTMLButtonElement>(null);
  const busy = stage !== 'idle' && stage !== 'complete';
  const complete = stage === 'complete';
  const currentIndex = stageIndex[stage];
  const doneWorkers = workers.filter(({ key }) => workerStates[key] === 'done').length;

  useEffect(() => {
    if (stage === 'approval') approveRef.current?.focus();
  }, [stage]);

  useEffect(() => {
    if (stage !== 'explore' && stage !== 'workers' && stage !== 'review') return;
    const reduced = prefersReducedMotion();
    const timers: number[] = [];

    if (stage === 'explore') {
      timers.push(window.setTimeout(() => setStage('approval'), reduced ? 320 : 1600));
    } else if (stage === 'workers') {
      for (const worker of workers) {
        timers.push(window.setTimeout(() => {
          setWorkerStates((previous) => ({ ...previous, [worker.key]: 'done' }));
        }, reduced ? worker.reducedDuration : worker.duration));
      }
      const longest = Math.max(
        ...workers.map((worker) => (reduced ? worker.reducedDuration : worker.duration)),
      );
      timers.push(window.setTimeout(() => setStage('review'), longest + (reduced ? 120 : 420)));
    } else {
      timers.push(window.setTimeout(() => setStage('complete'), reduced ? 320 : 1600));
    }

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [stage]);

  function run() {
    if (busy) return;
    setWorkerStates({ ...initialWorkers });
    setStage('explore');
  }

  function approve() {
    if (stage !== 'approval') return;
    setWorkerStates({ api: 'working', ui: 'working', tests: 'working' });
    setStage('workers');
    runRef.current?.focus();
  }

  const RunIcon = complete ? RotateCcw : Play;
  const runLabel = busy ? t('running') : complete ? t('rerun') : t('run');
  const status = stage === 'idle' ? t('status.idle')
    : stage === 'explore' ? t('status.explore')
      : stage === 'approval' ? t('status.approval')
        : stage === 'workers' ? t('status.workers', { done: doneWorkers, total: workers.length })
          : stage === 'review' ? t('status.review')
            : t('status.complete');
  const detailKey = stage === 'idle' ? 'explore'
    : stage === 'complete' ? 'review'
      : stage === 'approval' ? 'approve'
        : stage;
  const orchestratorActive = stage === 'explore' || stage === 'approval'
    || stage === 'review' || stage === 'complete';

  return (
    <div className="kit-team-player">
      <div className="kit-workflow-toolbar">
        <button
          ref={runRef}
          type="button"
          className="kit-button kit-button-primary"
          aria-disabled={busy}
          onClick={run}
        >
          <RunIcon size={16} aria-hidden="true" />
          {runLabel}
        </button>
        {stage === 'approval' && (
          <button
            ref={approveRef}
            type="button"
            className="kit-button kit-button-primary"
            onClick={approve}
          >
            <Check size={16} aria-hidden="true" />
            {t('approve')}
          </button>
        )}
        <p className="kit-workflow-status" role="status">{status}</p>
      </div>

      <div
        className="kit-team-board"
        role="region"
        tabIndex={0}
        aria-labelledby={heroSkills[3].target}
        aria-busy={stage === 'workers' ? true : undefined}
      >
        <ol className="kit-team-stages" aria-label={t('stagesLabel')} role="list">
          {stages.map(({ key, index }) => {
            const active = currentIndex === index;
            const done = currentIndex > index;

            return (
              <li
                key={key}
                className="kit-team-stage"
                data-state={active ? 'active' : done ? 'done' : 'idle'}
                aria-current={active ? 'step' : undefined}
              >
                <span className="kit-workflow-marker" aria-hidden="true">
                  {done ? <Check size={15} /> : index + 1}
                </span>
                <h4>{t(`stages.${key}.title`)}</h4>
              </li>
            );
          })}
        </ol>

        <div className="kit-team-workspace">
          <section
            className="kit-team-orchestrator"
            aria-label={t('orchestrator.label')}
            data-active={orchestratorActive || undefined}
          >
            <p className="kit-team-orchestrator-label">{t('orchestrator.label')}</p>
            <h4>{t(`orchestrator.views.${stage}.title`)}</h4>
            <ul className="kit-team-lines" role="list">
              <li>{t(`orchestrator.views.${stage}.line1`)}</li>
              <li>{t(`orchestrator.views.${stage}.line2`)}</li>
            </ul>
          </section>

          <section
            className="kit-team-herdr"
            aria-label={t('herdr.label')}
            data-active={stage === 'workers' || undefined}
          >
            <div className="kit-team-herdr-head">
              <span>{t('herdr.label')}</span>
              <code>sk-team</code>
            </div>
            <div className="kit-team-panes">
              {workers.map(({ key }) => {
                const state = workerStates[key];

                return (
                  <article
                    key={key}
                    className="kit-team-pane"
                    data-state={state}
                    aria-label={t(`tasks.${key}.name`)}
                  >
                    <div className="kit-team-pane-head">
                      <h4 className="kit-team-pane-title">{t(`tasks.${key}.name`)}</h4>
                      <span
                        className="kit-team-worker-status"
                        data-state={state}
                      >
                        {t(`workerStatus.${state}`)}
                      </span>
                    </div>
                    <p className="kit-team-pane-goal">{t(`tasks.${key}.goal`)}</p>
                    <ul className="kit-team-lines kit-team-pane-lines" role="list">
                      <li>{t(`tasks.${key}.line1`)}</li>
                      <li>{t(`tasks.${key}.line2`)}</li>
                      <li>{t(`tasks.${key}.line3`)}</li>
                    </ul>
                  </article>
                );
              })}
            </div>
            <p className="kit-team-herdr-note">{t('herdr.note')}</p>
          </section>
        </div>
      </div>

      <p className="kit-execution-detail">
        <strong>{t(`stages.${detailKey}.title`)}</strong> {t(`stages.${detailKey}.description`)}
      </p>
    </div>
  );
}
