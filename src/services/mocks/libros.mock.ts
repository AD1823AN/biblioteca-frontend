
import type { Libro } from '../../types/libros.types'

export const librosMock: Libro[] = [
  {
    id: 1,
    titulo: 'El principito',
    autores: ['Antoine de Saint-Exupéry'],
    tipoMaterial: 'Libro',
    clasificacion: 'Literatura',
    editorial: 'Salamandra',
    anioPublicacion: 1943,
    isbn: '9788498381498',
    descripcion: 'Obra literaria sobre un pequeño príncipe que viaja por diferentes planetas.',
    claveInterna: 'LIT-001',
    areaConocimiento: 'Literatura',
    ubicacion: {
      pasillo: '2',
      estante: '3',
      nivel: '2',
    },
    ejemplares: [
      {
        id: 101,
        codigo: 'LIT-001-E01',
        estado: 'Disponible',
        ubicacion: {
          pasillo: '2',
          estante: '3',
          nivel: '2',
        },
        fechaRegistro: '2026-12-03T10:00:00.000Z',
      },
      {
        id: 102,
        codigo: 'LIT-001-E02',
        estado: 'Disponible',
        ubicacion: {
          pasillo: '2',
          estante: '3',
          nivel: '3',
        },
        fechaRegistro: '2026-12-03T10:00:00.000Z',
      },
    ],
    estado: 'Activo',
    fechaRegistro: '2026-12-03T10:00:00.000Z',
  },
  {
    id: 2,
    titulo: 'Cien años de soledad',
    autores: ['Gabriel García Márquez'],
    tipoMaterial: 'Libro',
    clasificacion: 'Literatura latinoamericana',
    editorial: 'Editorial Diana',
    anioPublicacion: 1967,
    isbn: '9780307474728',
    descripcion: 'Novela que narra la historia de la familia Buendía.',
    claveInterna: 'LIT-002',
    areaConocimiento: 'Literatura',
    ubicacion: {
      pasillo: '1',
      estante: '2',
      nivel: '1',
    },
    ejemplares: [
      {
        id: 201,
        codigo: 'LIT-002-E01',
        estado: 'Disponible',
        ubicacion: {
          pasillo: '1',
          estante: '2',
          nivel: '1',
        },
        fechaRegistro: '2026-12-03T10:30:00.000Z',
      },
      {
        id: 202,
        codigo: 'LIT-002-E02',
        estado: 'Disponible',
        ubicacion: {
          pasillo: '1',
          estante: '2',
          nivel: '2',
        },
        fechaRegistro: '2026-12-03T10:30:00.000Z',
      },
    ],
    estado: 'Activo',
    fechaRegistro: '2026-12-03T10:30:00.000Z',
  },
]
