export enum Status {
  PENDING = 'Pendente',
  IN_PRODUCTION = 'Em Produção',
  READY = 'Pronto'
}

export interface Student {
  id: string;
  name: string;
  status: Status;
  lastUpdated: string;
}

export interface ExcelRow {
  Nome: string;
  Status?: string;
  [key: string]: any;
}