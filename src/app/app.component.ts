import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, ArrowUpRight, Mail, Phone, Menu, X, Download, CodeXml, Sparkles, Braces, Database, Layers3, Zap, BriefcaseBusiness, GraduationCap, ChevronDown } from 'lucide-angular';
import { finalize, switchMap } from 'rxjs';
import { NewPortalRegistration, NewPortalUser, PortalAuthService, PortalUser } from './portal-auth.service';

type Project = {
  number: string;
  category: string;
  title: string;
  period: string;
  context: string;
  description: string;
  stack: string[];
  features: string[];
  accent: string;
  art: 'assistant' | 'analytics' | 'scheme' | 'annuity';
};

type PortfolioTheme = 'signature' | 'arctic' | 'royal';
type CrudStatus = 'Planned' | 'In progress' | 'Done';
type CrudRow = {
  id: string;
  title: string;
  owner: string;
  status: CrudStatus;
};

const DEFAULT_CRUD_ROWS: CrudRow[] = [
  { id: 'demo-1', title: 'Portfolio refresh', owner: 'Naresh', status: 'In progress' },
  { id: 'demo-2', title: 'RAG assistant prototype', owner: 'Naresh', status: 'Planned' },
  { id: 'demo-3', title: 'Analytics dashboard', owner: 'Team', status: 'Done' }
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  readonly menuOpen = signal(false);
  readonly activeTheme = signal<PortfolioTheme>('signature');
  readonly themes: { id: PortfolioTheme; label: string }[] = [
    { id: 'signature', label: 'Signature blue' },
    { id: 'arctic', label: 'Arctic blue' },
    { id: 'royal', label: 'Royal blue' }
  ];
  readonly year = new Date().getFullYear();
  readonly ArrowUpRight = ArrowUpRight;
  readonly Mail = Mail;
  readonly Phone = Phone;
  readonly Menu = Menu;
  readonly X = X;
  readonly Download = Download;
  readonly Sparkles = Sparkles;
  readonly GraduationCap = GraduationCap;
  readonly ChevronDown = ChevronDown;
  readonly currentUser = signal<PortalUser | null>(null);
  readonly portalUsers = signal<PortalUser[]>([]);
  readonly assignableRoles = signal<string[]>([]);
  readonly portalBusy = signal(false);
  readonly portalError = signal('');
  readonly portalMessage = signal('');
  readonly crudRows = signal<CrudRow[]>([]);
  readonly crudStatuses: CrudStatus[] = ['Planned', 'In progress', 'Done'];
  readonly crudTableError = signal('');
  readonly crudTableMessage = signal('');
  readonly editingCrudRowId = signal<string | null>(null);
  readonly pendingDeleteCrudRowId = signal<string | null>(null);
  readonly draggedCrudRowId = signal<string | null>(null);
  crudTitle = '';
  crudOwner = '';
  crudStatus: CrudStatus = 'Planned';
  loginUsername = '';
  loginPassword = '';
  authMode: 'login' | 'register' = 'login';
  registerUsername = '';
  registerPassword = '';
  registerPasswordConfirm = '';
  newUsername = '';
  newPassword = '';
  newRole = 'User';

  readonly profile = {
    name: 'Kasaram Naresh',
    role: 'Angular Developer',
    photoPath: 'assets/naresh.jpg',
    certificatePath: 'assets/AI_White_Belt_certificate.png',
    email: 'kasaramnaresh2212@gmail.com',
    phone: '+91 9972954316',
    phoneLink: 'tel:+919972954316',
    linkedin: 'https://www.linkedin.com/in/kasaram-naresh-997359402/',
    github: 'https://github.com/kasaramnaresh422',
    resumePath: 'assets/Naresh_Kasaram_Resume.pdf'
  };

  readonly skills = [
    { name: 'Angular', detail: 'Angular 10–18, standalone components, routing', icon: CodeXml },
    { name: 'TypeScript', detail: 'Reusable components and responsive UI', icon: Braces },
    { name: 'RxJS', detail: 'switchMap, forkJoin and async workflows', icon: Zap },
    { name: 'Performance', detail: 'OnPush change detection and optimization', icon: Layers3 },
    { name: 'C# / .NET', detail: 'ASP.NET Core Web API and REST integration', icon: Database },
    { name: 'GenAI & RAG', detail: 'LLM APIs, embeddings and vector search', icon: Sparkles }
  ];

  readonly projects: Project[] = [
    {
      number: '01',
      category: 'FULL-STACK AI · PERSONAL PRACTICE PROJECT',
      title: 'AI Assistant with RAG',
      period: '10/2025 – Present',
      context: 'Self-Driven · In progress',
      description: 'Building a full-stack practice application with an Angular front end and C# / ASP.NET Core Web API backend to apply LLM integration and Retrieval-Augmented Generation.',
      stack: ['Angular', 'TypeScript', 'RxJS', 'C#', 'ASP.NET Core Web API', 'LLM APIs', 'RAG', 'Embeddings', 'Vector Search'],
      features: [
        'Prototyping embeddings and vector search to ground answers in document data',
        'Streaming LLM responses in an Angular chat interface',
        'Structured prompts and REST API integration'
      ],
      accent: 'cyan',
      art: 'assistant'
    },
    {
      number: '02',
      category: 'ANALYTICS · BT GROUP',
      title: 'WBW (Who Buys What)',
      period: '09/2023 – 08/2025',
      context: 'Angular Developer · Tech Mahindra',
      description: 'Built responsive analytical interfaces for a customer-product purchasing-pattern initiative, improving cross-department visibility into buying trends and contributing to an estimated 15% increase in revenue opportunities.',
      stack: ['Angular 15', 'JavaScript (ES6)', 'RxJS', 'HTML5', 'CSS3', 'REST APIs', 'Git', 'Figma'],
      features: [
        'Delivered responsive analytics interfaces for purchasing patterns',
        'Improved visibility into buying trends across departments',
        'Contributed to an estimated 15% increase in revenue opportunities'
      ],
      accent: 'violet',
      art: 'analytics'
    },
    {
      number: '03',
      category: 'SOCIAL SECURITY · TECH MAHINDRA',
      title: 'SSS — Social Security Scheme Portal',
      period: '03/2023 – 09/2023',
      context: 'Angular Developer · Tech Mahindra',
      description: 'Designed responsive enrollment and management experiences for the PMJJBY, PMSBY and AABY government-backed schemes, increasing user engagement by 25% through improved accessibility and cross-device usability.',
      stack: ['Angular 10', 'JavaScript (ES6)', 'RxJS', 'HTML5', 'CSS3', 'Git'],
      features: [
        'Built scheme enrollment and management interfaces',
        'Improved accessibility and usability across device sizes',
        'Increased user engagement by 25%'
      ],
      accent: 'orange',
      art: 'scheme'
    },
    {
      number: '04',
      category: 'FINANCIAL SERVICES · LIC',
      title: 'Annuity Platform',
      period: '09/2021 – 03/2023',
      context: 'Angular Developer · Tech Mahindra',
      description: 'Developed and maintained LIC annuity solutions including Jeevan Akshay-VII and Jeevan Shanti, supporting life-only, joint-survivor and return-of-purchase-price models for retirement planning.',
      stack: ['Angular 10', 'JavaScript (ES6)', 'HTML5', 'CSS3', 'Angular Material', 'Git', 'Bitbucket'],
      features: [
        'Supported Jeevan Akshay-VII and Jeevan Shanti solutions',
        'Worked across life-only and joint-survivor annuity options',
        'Supported return-of-purchase-price models'
      ],
      accent: 'violet',
      art: 'annuity'
    }
  ];

  readonly experience = [
    {
      role: 'Full Stack & AI Front-End Developer',
      company: 'Self-Driven · Independent Projects',
      period: '10/2025 – Present',
      description: 'Building practice projects that extend Angular front-end experience into C#/.NET APIs and AI-enabled application patterns.',
      responsibilities: [
        'Build Angular standalone-component and Signals interfaces for LLM assistants, including streaming responses and structured prompts.',
        'Prototype RAG workflows with embeddings and vector search to ground answers in document data.',
        'Prototype AI agents with tool calling and interfaces that surface task steps and results.',
        'Apply secure coding, dependency scanning, and manual review of AI-assisted code.'
      ],
      icon: Sparkles
    },
    {
      role: 'Angular Developer',
      company: 'Tech Mahindra',
      period: '09/2021 – 09/2025',
      description: 'Delivered scalable Angular applications with REST API integrations across three client engagements in financial services and analytics.',
      responsibilities: [
        'Cut application load time by 20% through front-end performance optimization (Bravo Award).',
        'Reduced unnecessary component re-rendering by nearly 30% using OnPush Change Detection.',
        'Improved development efficiency by 25% through reusable components and shared UI modules.',
        'Managed asynchronous workflows and real-time data synchronization with RxJS switchMap and forkJoin.',
        'Translated Figma wireframes into responsive, accessible interfaces and collaborated with backend and QA teams in Agile/Scrum.',
        'Received the Pat on the Back award for on-time delivery of high-priority modules.'
      ],
      icon: BriefcaseBusiness
    }
  ];

  readonly navItems = ['About', 'Skills', 'Projects', 'Lab', 'Experience', 'Portal', 'Contact'];

  constructor(private readonly portalAuth: PortalAuthService) {}

  ngOnInit(): void {
    this.loadCrudRows();

    const savedTheme = localStorage.getItem('portfolio-theme');
    if (this.isTheme(savedTheme)) {
      this.activeTheme.set(savedTheme);
    }

    this.portalAuth.initializeCsrf().pipe(
      switchMap(() => this.portalAuth.currentUser())
    ).subscribe({
      next: (user) => {
        this.currentUser.set(user);
        if (user.roles.includes('Admin')) {
          this.loadAdminData();
        }
      },
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          return;
        }
        this.portalError.set(this.errorMessage(error, 'The admin portal is unavailable. Start the .NET API and try again.'));
      }
    });
  }

  setTheme(theme: PortfolioTheme): void {
    this.activeTheme.set(theme);
    localStorage.setItem('portfolio-theme', theme);
  }

  private isTheme(theme: string | null): theme is PortfolioTheme {
    return this.themes.some((option) => option.id === theme);
  }

  scrollTo(id: string): void {
    document.getElementById(id.toLowerCase())?.scrollIntoView({ behavior: 'smooth' });
    this.menuOpen.set(false);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  handleProjectPointerMove(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') {
      return;
    }

    const card = event.currentTarget;
    if (!(card instanceof HTMLElement)) {
      return;
    }

    const bounds = card.getBoundingClientRect();
    const horizontalPosition = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const verticalPosition = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));

    card.style.setProperty('--project-tilt-x', `${(0.5 - verticalPosition) * 6}deg`);
    card.style.setProperty('--project-tilt-y', `${(horizontalPosition - 0.5) * 6}deg`);
  }

  resetProjectTilt(event: PointerEvent): void {
    const card = event.currentTarget;
    if (!(card instanceof HTMLElement)) {
      return;
    }

    card.style.removeProperty('--project-tilt-x');
    card.style.removeProperty('--project-tilt-y');
  }

  saveCrudRow(): void {
    this.crudTableError.set('');
    this.crudTableMessage.set('');
    const title = this.crudTitle.trim();
    const owner = this.crudOwner.trim();

    if (!title || !owner) {
      this.crudTableError.set('Enter both a task name and an owner.');
      return;
    }

    const editingId = this.editingCrudRowId();
    const nextRows = editingId
      ? this.crudRows().map((row) => row.id === editingId
        ? { ...row, title, owner, status: this.crudStatus }
        : row)
      : [...this.crudRows(), { id: crypto.randomUUID(), title, owner, status: this.crudStatus }];

    if (editingId && !this.crudRows().some((row) => row.id === editingId)) {
      this.crudTableError.set('That row no longer exists. Refresh the table and try again.');
      return;
    }

    if (!this.persistCrudRows(nextRows)) {
      return;
    }

    this.resetCrudForm();
    this.crudTableMessage.set(editingId ? 'Row updated and saved in this browser.' : 'Row created and saved in this browser.');
  }

  editCrudRow(row: CrudRow): void {
    this.crudTableError.set('');
    this.crudTableMessage.set('');
    this.editingCrudRowId.set(row.id);
    this.crudTitle = row.title;
    this.crudOwner = row.owner;
    this.crudStatus = row.status;
  }

  cancelCrudEdit(): void {
    this.resetCrudForm();
    this.crudTableError.set('');
    this.crudTableMessage.set('');
  }

  requestCrudDelete(rowId: string): void {
    this.pendingDeleteCrudRowId.set(rowId);
    this.crudTableError.set('');
    this.crudTableMessage.set('');
  }

  confirmCrudDelete(rowId: string): void {
    const nextRows = this.crudRows().filter((row) => row.id !== rowId);
    if (nextRows.length === this.crudRows().length) {
      this.crudTableError.set('That row no longer exists.');
      this.pendingDeleteCrudRowId.set(null);
      return;
    }

    if (!this.persistCrudRows(nextRows)) {
      return;
    }

    if (this.editingCrudRowId() === rowId) {
      this.resetCrudForm();
    }
    this.pendingDeleteCrudRowId.set(null);
    this.crudTableMessage.set('Row deleted and saved in this browser.');
  }

  cancelCrudDelete(): void {
    this.pendingDeleteCrudRowId.set(null);
  }

  startCrudDrag(event: DragEvent, rowId: string): void {
    this.draggedCrudRowId.set(rowId);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', rowId);
    }
  }

  allowCrudDrop(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  dropCrudRow(event: DragEvent, targetId: string): void {
    event.preventDefault();
    const sourceId = this.draggedCrudRowId();
    this.draggedCrudRowId.set(null);
    if (!sourceId || sourceId === targetId) {
      return;
    }

    const nextRows = [...this.crudRows()];
    const sourceIndex = nextRows.findIndex((row) => row.id === sourceId);
    const targetIndex = nextRows.findIndex((row) => row.id === targetId);
    if (sourceIndex < 0 || targetIndex < 0) {
      return;
    }

    const [movedRow] = nextRows.splice(sourceIndex, 1);
    nextRows.splice(targetIndex, 0, movedRow);
    if (this.persistCrudRows(nextRows)) {
      this.crudTableMessage.set('Row order updated and saved in this browser.');
    }
  }

  moveCrudRow(rowId: string, direction: -1 | 1): void {
    const rows = [...this.crudRows()];
    const currentIndex = rows.findIndex((row) => row.id === rowId);
    const targetIndex = currentIndex + direction;
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= rows.length) {
      return;
    }

    [rows[currentIndex], rows[targetIndex]] = [rows[targetIndex], rows[currentIndex]];
    if (this.persistCrudRows(rows)) {
      this.crudTableMessage.set('Row order updated and saved in this browser.');
    }
  }

  restoreCrudSampleRows(): void {
    if (this.persistCrudRows(DEFAULT_CRUD_ROWS.map((row) => ({ ...row })))) {
      this.resetCrudForm();
      this.pendingDeleteCrudRowId.set(null);
      this.crudTableMessage.set('Sample rows restored.');
    }
  }

  private loadCrudRows(): void {
    let savedRows: string | null;
    try {
      savedRows = localStorage.getItem('portfolio-crud-demo-rows');
    } catch (error: unknown) {
      if (!(error instanceof DOMException)) {
        throw error;
      }

      this.crudRows.set(DEFAULT_CRUD_ROWS.map((row) => ({ ...row })));
      this.crudTableError.set('Browser storage is unavailable. Changes cannot be saved between visits.');
      return;
    }

    if (savedRows === null) {
      this.crudRows.set(DEFAULT_CRUD_ROWS.map((row) => ({ ...row })));
      return;
    }

    let parsedRows: unknown;
    try {
      parsedRows = JSON.parse(savedRows);
    } catch (error: unknown) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }

      this.crudTableError.set('Saved table data is invalid. Restore the sample rows to continue.');
      return;
    }

    if (!this.isCrudRows(parsedRows)) {
      this.crudTableError.set('Saved table data has an unsupported format. Restore the sample rows to continue.');
      return;
    }

    this.crudRows.set(parsedRows);
  }

  private isCrudRows(value: unknown): value is CrudRow[] {
    return Array.isArray(value) && value.every((row: unknown) =>
      typeof row === 'object' &&
      row !== null &&
      'id' in row &&
      typeof row.id === 'string' &&
      'title' in row &&
      typeof row.title === 'string' &&
      'owner' in row &&
      typeof row.owner === 'string' &&
      'status' in row &&
      typeof row.status === 'string' &&
      this.crudStatuses.some((status) => status === row.status)
    );
  }

  private persistCrudRows(rows: CrudRow[]): boolean {
    try {
      localStorage.setItem('portfolio-crud-demo-rows', JSON.stringify(rows));
    } catch (error: unknown) {
      if (!(error instanceof DOMException)) {
        throw error;
      }

      this.crudTableError.set('Could not save changes in browser storage. Check available storage and try again.');
      return false;
    }

    this.crudRows.set(rows);
    this.crudTableError.set('');
    return true;
  }

  private resetCrudForm(): void {
    this.editingCrudRowId.set(null);
    this.crudTitle = '';
    this.crudOwner = '';
    this.crudStatus = 'Planned';
  }

  signIn(): void {
    this.portalError.set('');
    this.portalMessage.set('');
    this.portalBusy.set(true);

    this.portalAuth.signIn(this.loginUsername, this.loginPassword).pipe(
      finalize(() => this.portalBusy.set(false))
    ).subscribe({
      next: (user) => {
        this.currentUser.set(user);
        this.loginPassword = '';
        if (user.roles.includes('Admin')) {
          this.loadAdminData();
        }
      },
      error: (error: unknown) => {
        this.portalError.set(this.errorMessage(error, 'Sign-in failed. Check your username, password and account access.'));
      }
    });
  }

  chooseAuthMode(mode: 'login' | 'register'): void {
    this.authMode = mode;
    this.portalError.set('');
    this.portalMessage.set('');
  }

  portalTitle(): string {
    const user = this.currentUser();
    if (!user) {
      return this.authMode === 'register' ? 'Create your account' : 'Sign in';
    }

    return user.roles.includes('Admin') ? 'Account administration' : 'Your account';
  }

  portalBadge(): string {
    const user = this.currentUser();
    if (!user) {
      return 'SECURE ACCESS';
    }

    return user.roles.includes('Admin') ? 'ADMIN' : 'USER ACCOUNT';
  }

  registerAccount(): void {
    this.portalError.set('');
    this.portalMessage.set('');
    if (this.registerPassword !== this.registerPasswordConfirm) {
      this.portalError.set('The passwords do not match.');
      return;
    }

    this.portalBusy.set(true);
    const registration: NewPortalRegistration = {
      username: this.registerUsername,
      password: this.registerPassword
    };

    this.portalAuth.registerAccount(registration).pipe(
      finalize(() => this.portalBusy.set(false))
    ).subscribe({
      next: (user) => {
        this.loginUsername = user.username;
        this.loginPassword = '';
        this.registerUsername = '';
        this.registerPassword = '';
        this.registerPasswordConfirm = '';
        this.authMode = 'login';
        this.portalMessage.set('Account created. Sign in with your new credentials.');
      },
      error: (error: unknown) => {
        this.portalError.set(this.errorMessage(error, 'Could not register. Check the username and password requirements.'));
      }
    });
  }

  signOut(): void {
    this.portalError.set('');
    this.portalMessage.set('');
    this.portalBusy.set(true);

    this.portalAuth.signOut().pipe(
      finalize(() => this.portalBusy.set(false))
    ).subscribe({
      next: () => {
        this.currentUser.set(null);
        this.portalUsers.set([]);
        this.assignableRoles.set([]);
        this.portalMessage.set('You have been signed out.');
      },
      error: (error: unknown) => {
        this.portalError.set(this.errorMessage(error, 'Could not sign out. Please try again.'));
      }
    });
  }

  createAccount(): void {
    this.portalError.set('');
    this.portalMessage.set('');
    this.portalBusy.set(true);

    const newUser: NewPortalUser = {
      username: this.newUsername,
      password: this.newPassword,
      role: this.newRole
    };

    this.portalAuth.createUser(newUser).pipe(
      finalize(() => this.portalBusy.set(false))
    ).subscribe({
      next: (user) => {
        this.newUsername = '';
        this.newPassword = '';
        this.newRole = 'User';
        this.portalMessage.set(`Account "${user.username}" was created with the ${user.roles.join(', ')} role.`);
        this.loadUsers();
      },
      error: (error: unknown) => {
        this.portalError.set(this.errorMessage(error, 'Could not create the account. Check the username, password and role.'));
      }
    });
  }

  private loadAdminData(): void {
    this.portalAuth.roles().subscribe({
      next: (roles) => this.assignableRoles.set(roles),
      error: (error: unknown) => this.portalError.set(this.errorMessage(error, 'Could not load available roles.'))
    });
    this.loadUsers();
  }

  private loadUsers(): void {
    this.portalAuth.users().subscribe({
      next: (users) => this.portalUsers.set(users),
      error: (error: unknown) => this.portalError.set(this.errorMessage(error, 'Could not load accounts.'))
    });
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (!(error instanceof HttpErrorResponse)) {
      return fallback;
    }

    if (error.status === 0) {
      return 'Cannot connect to the .NET API. Make sure it is running, then try again.';
    }
    if (error.status === 401) {
      return 'Sign-in failed. Check your username, password and account access.';
    }
    if (error.status === 403) {
      return 'Admin access is required for this action.';
    }
    if (error.status === 429) {
      return 'Too many attempts. Please try again later.';
    }

    const body: unknown = error.error;
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') {
      return body.message;
    }

    if (typeof body === 'object' && body !== null && 'errors' in body && typeof body.errors === 'object' && body.errors !== null) {
      const validationErrors = Object.values(body.errors).flat();
      if (validationErrors.length > 0 && typeof validationErrors[0] === 'string') {
        return validationErrors[0];
      }
    }

    return fallback;
  }
}
