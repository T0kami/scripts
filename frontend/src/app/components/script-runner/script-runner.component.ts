import { Component, Input, OnInit, OnChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService, ScriptMetadata, ExecutionResult } from '../../services/api.service';

@Component({
  selector: 'app-script-runner',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './script-runner.component.html',
  styleUrls: ['./script-runner.component.scss']
})
export class ScriptRunnerComponent implements OnInit, OnChanges {
  @Input() script: ScriptMetadata | null = null;
  
  serverName: string = '';
  paramsInput: Record<string, string> = {};
  
  isExecuting: boolean = false;
  executionResult: ExecutionResult | null = null;

  constructor(
    private route: ActivatedRoute, 
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['server']) {
        this.serverName = params['server'];
      }
    });
  }

  ngOnChanges() {
    this.paramsInput = {};
    this.executionResult = null;
    if (this.script && this.script.params) {
      for (const param of this.script.params) {
        this.paramsInput[param.name] = ''; // init empty
      }
    }
  }

  runScript() {
    if (!this.script || !this.serverName) return;
    
    this.isExecuting = true;
    this.executionResult = null;

    this.api.executeScript(this.serverName, this.script.id, this.paramsInput).subscribe({
      next: (result) => {
        this.executionResult = result;
        this.isExecuting = false;
        this.cdr.detectChanges(); // Force redraw for zoneless
      },
      error: (err) => {
        this.executionResult = {
          stdout: '',
          stderr: '',
          exitCode: -1,
          error: err.error?.error || err.message || 'Execution Failed'
        };
        this.isExecuting = false;
        this.cdr.detectChanges(); // Force redraw for zoneless
      }
    });
  }
}

