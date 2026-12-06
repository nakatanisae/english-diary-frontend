import { useState, type SubmitEvent } from "react";
import { login, type User } from "../api";

type Props = { onLogin: (token: string, user: User) => void }

export function LoginForm(props: Props) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(e:SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        setError("")

        try {
            const result = await login(email, password)
            props.onLogin(result.token, result.user)
        } catch {
            setError("Failed to login. Please check your email address or password")
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <input type="email" value={email} placeholder="example@gmail.com" onChange={(e) => setEmail(e.target.value)}></input>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}></input>
            <button type="submit">Send</button>
            {error && <p>{error}</p>}
        </form>
    )
}