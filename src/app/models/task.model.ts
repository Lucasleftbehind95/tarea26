export interface Task {
  id?: number;
  title: string;
  description: string;
  category: string; // trabajo, estudio, hogar...
  priority: string; // bajo, medio, alto
  status: string;   // pendiente, completado
}
