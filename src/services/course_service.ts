import BaseService from './base_service.js';

export type CoursePageState = 'granted' | 'locked' | 'dead';
export type CoursePresentation = 'thematic' | 'chronological';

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
  state: CoursePageState;
  children?: CourseReference[];
}

export interface CourseLesson {
  id: string;
  title: string;
  references: CourseReference[];
}

export interface ResolvedCourse {
  id: string;
  title: string;
  presentation: CoursePresentation;
  sources: CourseSource[];
  lessons: CourseLesson[];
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
}

export default CourseService;
