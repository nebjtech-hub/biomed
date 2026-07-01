import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://jqmhwxdkgjougfctkyvu.supabase.co'
const SUPABASE_KEY = 'sb_publishable_qWjIH33Wd4oMwdMz6pVurQ_FH-IgSnN'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

// Listes de référence (alignées sur les ENUM de la base)
export const TYPES_INTERVENTION = [
  'Maintenance corrective',
  'Maintenance préventive',
  'Contrôle technique',
  'Installation',
  'Formation',
  'Dépannage',
  'Autre',
]

export const ETATS_EQUIPEMENT = [
  'Fonctionnel',
  'Fonctionnel avec réserve',
  'Hors service',
  'En attente de pièces',
  "En attente d'intervention externe",
]

export const ROLES = ['admin', 'technicien', 'responsable', 'lecteur']
