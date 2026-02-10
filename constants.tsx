import React from 'react';
import { CheckCircle2, Clock, Hammer, XCircle } from 'lucide-react';
import { Status } from './types';

export const STATUS_CONFIG = {
  [Status.READY]: {
    color: 'text-green-600',
    bg: 'bg-green-100',
    border: 'border-green-200',
    icon: <CheckCircle2 className="w-5 h-5 text-green-600" />,
    label: 'Pronto para Retirada',
    description: 'Sua carteirinha já está impressa e disponível.'
  },
  [Status.IN_PRODUCTION]: {
    color: 'text-blue-600',
    bg: 'bg-blue-100',
    border: 'border-blue-200',
    icon: <Hammer className="w-5 h-5 text-blue-600" />,
    label: 'Em Produção',
    description: 'Estamos confeccionando sua carteirinha.'
  },
  [Status.PENDING]: {
    color: 'text-yellow-600',
    bg: 'bg-yellow-100',
    border: 'border-yellow-200',
    icon: <Clock className="w-5 h-5 text-yellow-600" />,
    label: 'Pendente',
    description: 'Aguardando processamento ou dados.'
  }
};

export const MOCK_DATA = [];