import { useState, type SyntheticEvent } from 'react';

export type Lesson = { _id: string; title: string; topic: string; content: string; task: string };

type Props = {
  lessons: Lesson[];
  api: (path: string, options?: RequestInit) => Promise<unknown>;
  reload: () => Promise<void>;
};

const empty = { title: '', topic: '', content: '', task: '' };
const fields = ['title', 'topic', 'content', 'task'] as const;

export default function AdminPanel({ lessons, api, reload }: Props) {
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState('');
  const [message, setMessage] = useState('');

  async function run(path: string, method: string, body?: object) {
    try {
      await api(path, { method, body: body && JSON.stringify(body) });
      await reload();
      setForm(empty);
      setEditId('');
      setMessage('Saved');
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  function save(event: SyntheticEvent) {
    event.preventDefault();
    run(editId ? `/lessons/${editId}` : '/lessons', editId ? 'PATCH' : 'POST', form);
  }

  return (
    <>
      <form onSubmit={save}>
        <h2>{editId ? 'Edit lesson' : 'Add lesson'}</h2>
        {fields.map((field) => (
          <p key={field}>
            <input required placeholder={field} value={form[field]}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
          </p>
        ))}
        <button>Save</button>
        <p>{message}</p>
      </form>
      {lessons.map((lesson) => (
        <article key={lesson._id}>
          <h3>{lesson.title}</h3>
          <button onClick={() => { setEditId(lesson._id); setForm(lesson); }}>Edit</button>{' '}
          <button onClick={() => { if (window.confirm('Delete this lesson?')) run(`/lessons/${lesson._id}`, 'DELETE'); }}>
            Delete
          </button>
        </article>
      ))}
    </>
  );
}