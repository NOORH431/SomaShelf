import { useState, type SyntheticEvent } from 'react';

type Lesson = { _id: string; title: string; content: string; task: string };

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [lessons, setLessons] = useState<Lesson[]>([]);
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

  async function login(event: SyntheticEvent) {
    event.preventDefault();
    setMessage('Loading...');
    try {
      const data = await api('/users/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      setLessons(await api('/lessons', {}, data.token));
      const progress: { lessonId: string }[] = await api('/lessons/my/progress', {}, data.token);
      setDone(progress.map((p) => p.lessonId));
      setToken(data.token);
      setMessage('');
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

  return (
    <main>
      <h1>SomaShelf</h1>
      <p>{message}</p>
      {!token ? (
        <form onSubmit={login}>
          <p><input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} /></p>
          <p><input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} /></p>
          <button>Log in</button>
        </form>
      ) : (
        lessons.map((lesson) => (
          <article key={lesson._id}>
            <h2>{lesson.title}</h2>
            <p>{lesson.content}</p>
            <p><strong>Task:</strong> {lesson.task}</p>
            {done.includes(lesson._id) ? (
              <p>✅ Completed</p>
            ) : (
              <>
                <textarea
                  placeholder="Your answer"
                  value={answers[lesson._id] ?? ''}
                  onChange={(e) => setAnswers({ ...answers, [lesson._id]: e.target.value })}
                />
                <p><button onClick={() => complete(lesson._id)}>Mark complete</button></p>
              </>
            )}
          </article>
        ))
      )}
    </main>
  );
}