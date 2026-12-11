import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, ArrowUpRight, Github, Linkedin, Mail, Phone, Menu, X, Download, Code2, Sparkles, Braces, Database, Layers3, Zap, BriefcaseBusiness, GraduationCap, ChevronDown } from 'lucide-angular';
import { finalize, switchMap } from 'rxjs';
import { NewPortalUser, PortalAuthService, PortalUser } from './portal-auth.service';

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

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  readonly menuOpen = signal(false);
  readonly year = new Date().getFullYear();
  readonly ArrowUpRight = ArrowUpRight;
  readonly Github = Github;
  readonly Linkedin = Linkedin;
  readonly Mail = Mail;
  readonly Phone = Phone;
  readonly Menu = Menu;
  readonly X = X;
  readonly Download = Download;
  readonly Sparkles = Sparkles;
  readonly GraduationCap = GraduationCap;
  readonly ChevronDown = ChevronDown;
  readonly currentAdmin = signal<PortalUser | null>(null);
  readonly portalUsers = signal<PortalUser[]>([]);
  readonly assignableRoles = signal<string[]>([]);
  readonly portalBusy = signal(false);
  readonly portalError = signal('');
  readonly portalMessage = signal('');
  loginUsername = '';
  loginPassword = '';
  newUsername = '';
  newPassword = '';
  newRole = 'User';

  readonly profile = {
    name: 'Kasaram Naresh',
    role: 'Angular Developer',
    email: 'kasaramnaresh2212@gmail.com',
    phone: '+91 9972954316',
    phoneLink: 'tel:+919972954316',
    linkedin: 'https://www.linkedin.com/in/kasaram-naresh-997359402/',
    github: 'https://github.com/kasaramnaresh422',
    resumePath: 'assets/Naresh_Kasaram_Resume.pdf'
  };

  readonly skills = [
    { name: 'Angular', detail: 'Angular 10–18, standalone components, routing', icon: Code2 },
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

  readonly navItems = ['About', 'Skills', 'Projects', 'Experience', 'Portal', 'Contact'];

  constructor(private readonly portalAuth: PortalAuthService) {}

  ngOnInit(): void {
    this.portalAuth.initializeCsrf().pipe(
      switchMap(() => this.portalAuth.currentAdmin())
    ).subscribe({
      next: (admin) => {
        this.currentAdmin.set(admin);
        this.loadAdminData();
      },
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          return;
        }
        this.portalError.set(this.errorMessage(error, 'The admin portal is unavailable. Start the .NET API and try again.'));
      }
    });
  }

  scrollTo(id: string): void {
    document.getElementById(id.toLowerCase())?.scrollIntoView({ behavior: 'smooth' });
    this.menuOpen.set(false);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  signIn(): void {
    this.portalError.set('');
    this.portalMessage.set('');
    this.portalBusy.set(true);

    this.portalAuth.signIn(this.loginUsername, this.loginPassword).pipe(
      finalize(() => this.portalBusy.set(false))
    ).subscribe({
      next: (admin) => {
        this.currentAdmin.set(admin);
        this.loginPassword = '';
        this.loadAdminData();
      },
      error: (error: unknown) => {
        this.portalError.set(this.errorMessage(error, 'Sign-in failed. Only Admin-role accounts can access this portal.'));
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
        this.currentAdmin.set(null);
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
      return 'Sign-in failed. Check your credentials; only Admin-role accounts can access this portal.';
    }
    if (error.status === 403) {
      return 'Admin access is required for this action.';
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
