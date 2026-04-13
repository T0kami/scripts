import { Component } from '@angular/core';
import { ScriptLibraryComponent } from './components/script-library/script-library.component';
import { ScriptRunnerComponent } from './components/script-runner/script-runner.component';
import { ScriptMetadata } from './services/api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ScriptLibraryComponent, ScriptRunnerComponent],
  template: `
    <main class="layout">
      <div class="sidebar">
        <h1>Launchpad <span class="icon">🚀</span></h1>
        <app-script-library (scriptSelected)="onScriptSelected($event)"></app-script-library>
      </div>
      <div class="content">
        <app-script-runner [script]="selectedScript"></app-script-runner>
      </div>
    </main>
  `,
  styles: [`
    .layout {
      display: flex;
      height: 100vh;
      background: var(--bg-primary);
      color: var(--text-primary);
      overflow: hidden;
    }
    .sidebar {
      width: 380px;
      padding: 30px 20px;
      border-right: 1px solid rgba(255,255,255,0.05);
      background: var(--bg-secondary);
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
      z-index: 2;
      box-shadow: 4px 0 15px rgba(0,0,0,0.2);
    }
    .content {
      flex: 1;
      padding: 40px;
      background: var(--bg-primary);
      position: relative;
      overflow-y: auto;
    }
    .content::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(102,252,241,0.03) 0%, transparent 60%);
      pointer-events: none;
      z-index: 0;
    }
    app-script-library {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    app-script-runner {
      position: relative;
      z-index: 1;
    }
    h1 {
      color: var(--accent-color);
      margin-top: 0;
      margin-bottom: 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 700;
      letter-spacing: -0.5px;
    }
    .icon {
      font-size: 1.2em;
    }
  `]
})
export class App {
  selectedScript: ScriptMetadata | null = null;

  onScriptSelected(script: ScriptMetadata) {
    this.selectedScript = script;
  }
}
