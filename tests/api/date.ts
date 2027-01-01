// Datele și adresele folosite pentru mocking în Sesiunea 16.

// Forma unui task la jsonplaceholder (aceeași pe care o simulăm)
export type TaskApi = {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
};

// Tipare glob. Atenție: „?” dintr-un glob este chiar semnul întrebării.
export const LISTA = '**/todos?_limit=5'; // GET – lista inițială
export const TODOS = '**/todos'; // POST – task nou
export const TODO_ID = '**/todos/*'; // DELETE – /todos/<id>

// Aceleași trei task-uri ca în tema M16
export const TASKURI_SIMULATE: TaskApi[] = [
  { userId: 1, id: 1, title: 'Task simulat: verificare login', completed: false },
  { userId: 1, id: 2, title: 'Task simulat: raport de bug', completed: false },
  { userId: 1, id: 3, title: 'Task simulat: test de regresie', completed: false },
];

// Textele exacte afișate de aplicație când rețeaua sau serverul cad
export const MESAJE = {
  eroareLista: 'Eroare la aducerea datelor!',
  eroareSalvare: 'Eroare la salvarea pe rețea!',
  eroareStergere: 'Eroare de rețea la ștergere!',
};

// Un task nou, cu forma de la server
export const taskApi = (id: number, title: string): TaskApi => ({
  userId: 1,
  id,
  title,
  completed: false,
});
