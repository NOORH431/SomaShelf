import { useState, type SyntheticEvent } from 'react';
import AdminPanel, { type Lesson } from './AdminPanel';

export default function App() {
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [role, setRole] = useState('');
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [topic, setTopic] = useState('');
  const [page, setPage] = useState(1);
  const [done, setDone] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');

  async function api(path: string, options: RequestInit = {}, key = token) {
    const response = await fetch(`/api${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    return data;
  }

  async function load(nextPage: number, nextTopic = topic, key = token) {
    const query = new URLSearchParams({ page: String(nextPage) });
    if (nextTopic.trim()) query.set('topic', nextTopic.trim());
    setMessage('Loading...');
    try {
      setLessons(await api(`/lessons?${query}`, {}, key));
      setPage(nextPage);
      setMessage('');
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function submit(event: SyntheticEvent) {
    event.preventDefault();
    setMessage('Loading...');
    try {
      if (isNew) {
        await api('/users/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
        setIsNew(false);
        setMessage('Account created. Now log in.');
        return;
      }
      const data = await api('/users/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      const progress: { lessonId: string }[] = await api('/lessons/my/progress', {}, data.token);
      setDone(progress.map((p) => p.lessonId));
      setToken(data.token);
      setRole(data.user.role);
      setMessage('');
      await load(1, '', data.token);
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  async function complete(id: string) {
    try {
      await api(`/lessons/${id}/complete`, { method: 'POST', body: JSON.stringify({ answer: answers[id] }) });
      setDone([...done, id]);
      setMessage('');
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  function logout() {
    setToken('');
    setRole('');
    setPassword('');
    setLessons([]);
    setTopic('');
    setPage(1);
    setDone([]);
    setAnswers({});
    setMessage('');
  }

  return (
    <main>
      <h1>SomaShelf</h1>
      <p>{message}</p>
      {!token ? (
        <form onSubmit={submit}>
          {isNew && <p><input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} /></p>}
          <p><input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} /></p>
          <p><input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} /></p>
          <button>{isNew ? 'Register' : 'Log in'}</button>{' '}
          <button type="button" onClick={() => { setIsNew(!isNew); setMessage(''); }}>
            {isNew ? 'I have an account' : 'New learner'}
          </button>
        </form>
      ) : (
        <>
          <button onClick={logout}>Log out</button>
          <p>
            <input placeholder="Filter by topic, e.g. html" value={topic}
              onChange={(e) => { setTopic(e.target.value); load(1, e.target.value); }} />
          </p>
          {role === 'admin' && <AdminPanel lessons={lessons} api={api} reload={() => load(page)} />}
          {lessons.length === 0 && <p>No lessons found.</p>}
          {role !== 'admin' && lessons.map((lesson) => (
            <article key={lesson._id}>
              <h2>{lesson.title}</h2>
              <p>{lesson.content}</p>
              <p><strong>Task:</strong> {lesson.task}</p>
              {done.includes(lesson._id) ? (
                <p>✅ Completed</p>
              ) : (
                <>
                  <textarea placeholder="Your answer" value={answers[lesson._id] ?? ''}
                    onChange={(e) => setAnswers({ ...answers, [lesson._id]: e.target.value })} />
                  <p><button onClick={() => complete(lesson._id)}>Mark complete</button></p>
                </>
              )}
            </article>
          ))}
          <p>
            <button disabled={page === 1} onClick={() => load(page - 1)}>Previous</button>{' '}
            Page {page}{' '}
            <button disabled={lessons.length < 10} onClick={() => load(page + 1)}>Next</button>
          </p>
        </>
      )}
    </main>
  );
}