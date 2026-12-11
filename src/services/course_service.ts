import BaseService from './base_service.js';

export type CoursePageState = 'granted' | 'locked' | 'dead';
export type CoursePresentation = 'thematic' | 'chronological';
export type CourseReferenceSection = 'homework' | 'material';

export interface CourseSource {
  isbn: string;
  host: string;
  title: string;
}

export interface CourseReference {
  isbn: string;
  uid: number;
  title: string;
  description?: string;
  section?: CourseReferenceSection;
  note?: string;
  state: CoursePageState;
  children?: CourseReference[];
}

export interface CourseLink {
  label: string;
  url: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  description?: string;
  teacherPlan?: string;
  links?: CourseLink[];
  references: CourseReference[];
}

export interface ResolvedCourse {
  id: string;
  title: string;
  introduction?: string;
  teacherPlan?: string;
  presentation: CoursePresentation;
  sources: CourseSource[];
  lessons: CourseLesson[];
}

export interface CourseWriteRequest {
  document: string;
  title?: string;
  presentation?: CoursePresentation;
}

export interface CourseLinkReport {
  lesson: string;
  url: string;
}

export interface CourseSkippedLink extends CourseLinkReport {
  reason: string;
}

export interface CourseWriteResult {
  id: string;
  url: string;
  lessons: number;
  references: number;
  external: CourseLinkReport[];
  skipped: CourseSkippedLink[];
}

export interface CourseListItem {
  id: string;
  title: string;
  url: string;
  updatedAt: string;
  lessons: number;
  presentation: CoursePresentation;
}

export interface CoursePageResponse {
  state: CoursePageState;
  lockReason?: string;
  page?: unknown;
  source: CourseSource;
}

export class CourseService extends BaseService {
  readonly serviceName = 'course' as const;

  async getCourse({
    courseId,
    timeout = 5000
  }: {
    courseId: string;
    timeout?: number;
  }): Promise<ResolvedCourse> {
    const url = `${this.getUrlPrefix()}/courses/${encodeURIComponent(courseId)}`;
    const headers: HeadersInit = new Headers();

    const response = await this.getAsync({ url, headers, timeout });
    return response.json();
  }

  async getCoursePage({
    courseId,
    isbn,
    uid,
    timeout = 5000
  }: {
    courseId: string;
    isbn: string;
    uid: number;
    timeout?: number;
  }): Promise<CoursePageResponse> {
    const url = `${this.getUrlPrefix()}/courses/${encodeURIComponent(courseId)}/pages/${encodeURIComponent(isbn)}/${uid}`;
    const headers: HeadersInit = new Headers();

    const response = await this.getAsync({ url, headers, timeout });
    return response.json();
  }

  async createCourse({
    document,
    title,
    presentation,
    timeout = 30000
  }: CourseWriteRequest & { timeout?: number }): Promise<CourseWriteResult> {
    const url = `${this.getUrlPrefix()}/courses`;
    const headers: HeadersInit = new Headers();

    headers.append('Content-Type', 'application/json');
    const response = await this.postAsync({
      url,
      headers,
      body: JSON.stringify({ document, title, presentation }),
      timeout
    });
    return response.json();
  }

  async updateCourse({
    courseId,
    document,
    title,
    presentation,
    timeout = 30000
  }: CourseWriteRequest & {
    courseId: string;
    timeout?: number;
  }): Promise<CourseWriteResult> {
    const url = `${this.getUrlPrefix()}/courses/${encodeURIComponent(courseId)}`;
    const headers: HeadersInit = new Headers();

    headers.append('Content-Type', 'application/json');
    const response = await this.putAsync({
      url,
      headers,
      body: JSON.stringify({ document, title, presentation }),
      timeout
    });
    return response.json();
  }

  async listMyCourses({ timeout = 5000 }: { timeout?: number } = {}): Promise<
    CourseListItem[]
  > {
    const url = `${this.getUrlPrefix()}/courses?owner=me`;
    const headers: HeadersInit = new Headers();

    const response = await this.getAsync({ url, headers, timeout });
    return response.json();
  }
}

export default CourseService;
