import { UNIVERSAL_SIZE_CHART, type Product, type ShoeSize } from '../shared/types.ts';

function buildSizes(euList: string[], baseStock = 8): ShoeSize[] {
  return euList
    .map((eu) => {
      const entry = UNIVERSAL_SIZE_CHART.find((s) => s.eu === eu);
      if (!entry) return null;
      return {
        ...entry,
        stock: baseStock,
      };
    })
    .filter((item): item is ShoeSize => item !== null);
}

const now = new Date().toISOString();

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod_aether_stride',
    name: 'Aether Stride 01',
    brand: 'My Portal Lab',
    category: 'Running',
    gender: 'Unisex',
    priceCents: 16800,
    colorway: 'Tiza / Azul Cobalto',
    description:
      'Zapatilla técnica de alto retorno con tejido de punto transpirable y estabilizador estructural en el talón para asfalto y entrenamiento diario.',
    imageUrl: '/src/assets/images/shoe_runner_cobalt_1797184602471.jpg',
    illustrationType: 'runner',
    featured: true,
    active: true,
    sizes: buildSizes(['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'], 6),
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'prod_verona_court',
    name: 'Verona Court Low',
    brand: 'Atelier MP',
    category: 'Urbano',
    gender: 'Unisex',
    priceCents: 14500,
    colorway: 'Blanco Hueso / Gamuza Arena',
    description:
      'Silueta baja minimalista confeccionada en piel vacuna de grano completo con inserto lateral en ante suave y suela cosida de perfil limpio.',
    imageUrl: '/src/assets/images/shoe_leather_court_1797184601848.jpg',
    illustrationType: 'sneaker',
    featured: true,
    active: true,
    sizes: buildSizes(['35', '36', '37', '38', '39', '40', '41', '42', '43', '44'], 9),
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'prod_kuro_trail',
    name: 'Kuro Trail GTX',
    brand: 'My Portal Lab',
    category: 'Running',
    gender: 'Hombre',
    priceCents: 18900,
    colorway: 'Obsidiana / Grafito',
    description:
      'Calzado todoterreno con malla ripstop hidrofóbica, puntera reforzada y taqueado multidireccional diseñado para tracción en terreno técnico.',
    imageUrl: '/src/assets/images/shoe_trail_obsidian_1797184602842.jpg',
    illustrationType: 'runner',
    featured: false,
    active: true,
    sizes: buildSizes(['39', '40', '41', '42', '43', '44', '45', '46'], 5),
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'prod_chelsea_noir',
    name: 'Atelier Chelsea Noir',
    brand: 'Casa Verona',
    category: 'Botas',
    gender: 'Unisex',
    priceCents: 22500,
    colorway: 'Negro Mate',
    description:
      'Bota Chelsea arquitectónica de piel lisa tratada, elásticos laterales de alta recuperación y suela antideslizante de construcción duradera.',
    imageUrl: '/src/assets/images/shoe_chelsea_boot_1797184603729.jpg',
    illustrationType: 'boot',
    featured: true,
    active: true,
    sizes: buildSizes(['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'], 4),
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'prod_nido_junior',
    name: 'Nido Step Junior',
    brand: 'My Portal Kids',
    category: 'Infantil',
    gender: 'Infantil',
    priceCents: 7800,
    colorway: 'Arena Cálida / Marino',
    description:
      'Diseño ergonómico para pies en crecimiento con doble ajuste de velcro, cordones elásticos y plantilla anatómica lavable.',
    imageUrl: '/src/assets/images/shoe_kids_classic_1797184604552.jpg',
    illustrationType: 'sneaker',
    featured: false,
    active: true,
    sizes: buildSizes(['24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34'], 10),
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'prod_siena_sculpt',
    name: 'Siena Sculpt Runner',
    brand: 'Atelier MP',
    category: 'Urbano',
    gender: 'Mujer',
    priceCents: 15800,
    colorway: 'Piedra / Gris Pizarra',
    description:
      'Zapatilla escultórica de uso diario que combina paneles de piel suave, malla técnica ventilada y entresuela geométrica ligera.',
    imageUrl: '/src/assets/images/hero_shoe_showcase_1797184601862.jpg',
    illustrationType: 'sneaker',
    featured: true,
    active: true,
    sizes: buildSizes(['35', '36', '37', '38', '39', '40', '41'], 7),
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'prod_oxford_espresso',
    name: 'Derby Oxford Espresso',
    brand: 'Casa Verona',
    category: 'Formal',
    gender: 'Hombre',
    priceCents: 21000,
    colorway: 'Café Espresso',
    description:
      'Zapato clásico de horma contemporánea en piel bruñida a mano con forro completo en badana y tacón amortiguado para jornadas largas.',
    imageUrl: 'vector://oxford',
    illustrationType: 'oxford',
    featured: false,
    active: true,
    sizes: buildSizes(['39', '40', '41', '42', '43', '44', '45', '46', '47'], 5),
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'prod_loafer_marfil',
    name: 'Mocasín Atelier Marfil',
    brand: 'Casa Verona',
    category: 'Formal',
    gender: 'Mujer',
    priceCents: 17400,
    colorway: 'Marfil / Cobalto Sutil',
    description:
      'Mocasín de líneas limpias con plantilla acolchada de memoria y suela flexible de perfil fino ideal para oficina y eventos.',
    imageUrl: 'vector://loafer',
    illustrationType: 'loafer',
    featured: false,
    active: true,
    sizes: buildSizes(['35', '36', '37', '38', '39', '40', '41'], 6),
    createdAt: now,
    updatedAt: now,
  },
];
