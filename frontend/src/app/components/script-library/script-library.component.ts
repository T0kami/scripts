import { Component, OnInit, Output, EventEmitter, HostListener, OnDestroy, ViewChild, ViewChildren, QueryList, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, ScriptMetadata } from '../../services/api.service';

@Component({
  selector: 'app-script-library',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './script-library.component.html',
  styleUrls: ['./script-library.component.scss']
})
export class ScriptLibraryComponent implements OnInit, OnDestroy {
  @ViewChild('libraryContainer') libraryContainer!: ElementRef;
  @ViewChild('searchBar') searchBar!: ElementRef;
  @ViewChild('paginationBar') paginationBar!: ElementRef;
  @ViewChildren('scriptCardRef') scriptCards!: QueryList<ElementRef>;

  scripts: ScriptMetadata[] = [];
  filteredScripts: ScriptMetadata[] = [];
  searchQuery: string = '';

  currentPage: number = 1;
  pageSize: number = 5;

  expandedScriptId: string | null = null;

  @Output() scriptSelected = new EventEmitter<ScriptMetadata>();

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.api.getScripts().subscribe({
      next: (data) => {
        this.scripts = data;
        this.filteredScripts = data;
        // Small delay to ensure initial view is rendered
        setTimeout(() => this.onResize(), 100);
      },
      error: (err) => console.error('Failed to load scripts', err)
    });
  }

  ngOnDestroy() { }

  @HostListener('window:resize')
  onResize() {
    if (!this.libraryContainer || !this.searchBar || !this.paginationBar) return;
    
    const containerHeight = this.libraryContainer.nativeElement.offsetHeight;
    const searchHeight = this.searchBar.nativeElement.offsetHeight;
    const paginationHeight = this.paginationBar.nativeElement.offsetHeight;
    
    const available = containerHeight - searchHeight - paginationHeight;
    
    // Dynamic card height and gap detection
    let cardHeight = 60;
    let gapHeight = 12;

    // Measure actual card if any are rendered
    const firstCard = this.scriptCards?.first;
    if (firstCard) {
      cardHeight = firstCard.nativeElement.offsetHeight;
      
      // Also try to detect gap from the grid style
      const grid = firstCard.nativeElement.parentElement;
      if (grid) {
        const style = window.getComputedStyle(grid);
        const rowGap = parseInt(style.rowGap || style.gap);
        if (!isNaN(rowGap)) gapHeight = rowGap;
      }
    }
    
    // n cards take: n * cardHeight + (n-1) * gapHeight
    //   = n * (cardHeight + gapHeight) - gapHeight
    const count = Math.floor((available + gapHeight) / (cardHeight + gapHeight));
    const newSize = Math.max(1, count);
    
    if (newSize !== this.pageSize) {
      const currentItemIndex = (this.currentPage - 1) * this.pageSize;
      this.pageSize = newSize;
      
      this.currentPage = Math.max(1, Math.min(
        this.totalPages,
        Math.floor(currentItemIndex / this.pageSize) + 1
      ));
      
      this.cdr.detectChanges();
    }
  }

  filterScripts() {
    this.currentPage = 1;
    const query = this.searchQuery.toLowerCase().trim();
    if (!query) {
      this.filteredScripts = this.scripts;
    } else {
      this.filteredScripts = this.scripts.filter(s =>
        s.name.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query) ||
        s.params.some(p => p.name.toLowerCase().includes(query))
      );
    }
    // Recalculate size immediately after results change
    setTimeout(() => this.onResize(), 0);
  }

  get paginatedScripts(): ScriptMetadata[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredScripts.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredScripts.length / this.pageSize));
  }

  prevPage() {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage() {
    if (this.currentPage < this.totalPages) this.currentPage++;
  }

  selectScript(script: ScriptMetadata) {
    this.scriptSelected.emit(script);
    this.expandedScriptId = this.expandedScriptId === script.id ? null : script.id;
  }
}
