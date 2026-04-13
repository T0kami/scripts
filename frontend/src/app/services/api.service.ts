import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ScriptParam {
  name: string;
  description: string;
}

export interface ScriptMetadata {
  id: string;
  name: string;
  description: string;
  params: ScriptParam[];
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  constructor(private http: HttpClient) {}

  getScripts(): Observable<ScriptMetadata[]> {
    return this.http.get<ScriptMetadata[]>('/api/scripts', {
      withCredentials: true
    });
  }

  executeScript(server: string, script: string, params: Record<string, string>): Observable<ExecutionResult> {
    return this.http.post<ExecutionResult>('/api/execute', { server, script, params }, {
      withCredentials: true
    });
  }
}
